import fs from 'fs';
import path from 'path';
import { Signal, SIGNAL_CATEGORIES } from './types';

const DATA_DIR = path.resolve(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'signals.json');

let signals: Map<string, Signal> = new Map();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadSignals(): void {
  ensureDataDir();
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const data: Signal[] = JSON.parse(raw);
      signals = new Map();
      for (const s of data) {
        if (SIGNAL_CATEGORIES.includes(s.category)) {
          signals.set(s.id, s);
        }
      }
      console.log(`[store] Loaded ${signals.size} signals from disk`);
    }
  } catch (err) {
    console.error('[store] Failed to load signals:', err);
  }
}

function persistSignals(): void {
  ensureDataDir();
  try {
    const data = Array.from(signals.values());
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('[store] Failed to persist signals:', err);
  }
}

function schedulePersist(): void {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(persistSignals, 2000);
}

export function getAllSignals(): Signal[] {
  return Array.from(signals.values());
}

export function getActiveSignals(): Signal[] {
  const now = Date.now();
  return Array.from(signals.values()).filter((s) => {
    const age = now - s.createdAt;
    return s.trust > 0 && age < 24 * 60 * 60 * 1000;
  });
}

export function getSignalById(id: string): Signal | undefined {
  return signals.get(id);
}

export function addSignal(signal: Signal): void {
  signals.set(signal.id, signal);
  schedulePersist();
}

export function updateSignal(signal: Signal): void {
  signals.set(signal.id, signal);
  schedulePersist();
}

export function removeSignal(id: string): void {
  signals.delete(id);
  schedulePersist();
}

export function getSignalsForHeatmap(): [number, number, number][] {
  return getActiveSignals().map((s) => [s.lat, s.lng, s.trust]);
}

process.on('SIGINT', () => {
  persistSignals();
  process.exit(0);
});

process.on('SIGTERM', () => {
  persistSignals();
  process.exit(0);
});