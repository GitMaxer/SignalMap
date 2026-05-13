import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Signal } from '../types';

interface UseSocketOptions {
  onSignalNew?: (signal: Signal) => void;
  onSignalUpdated?: (signal: Signal) => void;
  onSignalRemoved?: (signalId: string) => void;
}

export function useSocket(options: UseSocketOptions): Socket | null {
  const socketRef = useRef<Socket | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const socket = io('/', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });

    socket.on('connect', () => {
      console.log('[ws] Connected:', socket.id);
    });

    socket.on('signal:new', (data: { signal: Signal }) => {
      optionsRef.current.onSignalNew?.(data.signal);
    });

    socket.on('signal:updated', (data: { signal: Signal }) => {
      optionsRef.current.onSignalUpdated?.(data.signal);
    });

    socket.on('signal:removed', (data: { signalId: string }) => {
      optionsRef.current.onSignalRemoved?.(data.signalId);
    });

    socket.on('disconnect', () => {
      console.log('[ws] Disconnected');
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  return socketRef.current;
}