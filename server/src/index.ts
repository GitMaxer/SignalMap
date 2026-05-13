import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import {
  Signal,
  CreateSignalPayload,
  ConfirmSignalPayload,
  SIGNAL_CATEGORIES,
} from './types';
import {
  loadSignals,
  getActiveSignals,
  getSignalById,
  addSignal,
  updateSignal,
  getSignalsForHeatmap,
} from './store';
import { startDecayLoop } from './decay';

const PORT = parseInt(process.env.PORT || '3001', 10);
const CLIENT_DIST = path.resolve(__dirname, '../../client/dist');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// Serve static client build in production
app.use(express.static(CLIENT_DIST));

// --- REST API ---

// Get all active signals
app.get('/api/signals', (_req, res) => {
  const signals = getActiveSignals();
  res.json(signals);
});

// Get heatmap data
app.get('/api/signals/heatmap', (_req, res) => {
  const data = getSignalsForHeatmap();
  res.json(data);
});

// Create a new signal
app.post('/api/signals', (req, res) => {
  const payload = req.body as CreateSignalPayload;

  if (!payload || !SIGNAL_CATEGORIES.includes(payload.category)) {
    return res.status(400).json({ error: 'Invalid category' });
  }
  if (
    typeof payload.lat !== 'number' ||
    typeof payload.lng !== 'number' ||
    payload.lat < -90 ||
    payload.lat > 90 ||
    payload.lng < -180 ||
    payload.lng > 180
  ) {
    return res.status(400).json({ error: 'Invalid coordinates' });
  }
  if (!payload.clientFingerprint || typeof payload.clientFingerprint !== 'string') {
    return res.status(400).json({ error: 'Missing client fingerprint' });
  }

  const note =
    payload.note && typeof payload.note === 'string'
      ? payload.note.slice(0, 200)
      : undefined;

  const signal: Signal = {
    id: uuidv4(),
    category: payload.category,
    lat: payload.lat,
    lng: payload.lng,
    trust: 1,
    confirmations: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    note,
    clientFingerprints: [payload.clientFingerprint],
  };

  addSignal(signal);
  io.emit('signal:new', { type: 'new', signal });

  console.log(`[api] New signal: ${signal.id} (${signal.category})`);
  res.status(201).json(signal);
});

// Confirm a signal
app.post('/api/signals/:id/confirm', (req, res) => {
  const { id } = req.params;
  const payload = req.body as ConfirmSignalPayload;

  if (!payload.clientFingerprint) {
    return res.status(400).json({ error: 'Missing client fingerprint' });
  }

  const signal = getSignalById(id);
  if (!signal) {
    return res.status(404).json({ error: 'Signal not found' });
  }

  const age = Date.now() - signal.createdAt;
  if (age >= 24 * 60 * 60 * 1000) {
    return res.status(410).json({ error: 'Signal expired' });
  }
  if (signal.trust <= 0) {
    return res.status(410).json({ error: 'Signal decayed' });
  }

  if (signal.clientFingerprints.includes(payload.clientFingerprint)) {
    return res.status(409).json({ error: 'Already confirmed by this client' });
  }

  const updatedSignal: Signal = {
    ...signal,
    confirmations: signal.confirmations + 1,
    trust: Math.min(10, signal.trust + 1),
    updatedAt: Date.now(),
    clientFingerprints: [...signal.clientFingerprints, payload.clientFingerprint],
  };

  updateSignal(updatedSignal);
  io.emit('signal:updated', { type: 'updated', signal: updatedSignal });

  console.log(`[api] Signal confirmed: ${id} (trust: ${updatedSignal.trust})`);
  res.json(updatedSignal);
});

// --- WebSocket ---
io.on('connection', (socket) => {
  console.log(`[ws] Client connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`[ws] Client disconnected: ${socket.id}`);
  });
});

// --- Catch-all for SPA ---
app.get('*', (_req, res) => {
  res.sendFile(path.join(CLIENT_DIST, 'index.html'));
});

// --- Start ---
loadSignals();
startDecayLoop();

server.listen(PORT, () => {
  console.log(`[server] SignalMap server running on http://localhost:${PORT}`);
});