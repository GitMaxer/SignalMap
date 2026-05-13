import { useRef, useEffect } from 'react';

function generateId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 24; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

export function useClientId(): string {
  const idRef = useRef<string>('');

  useEffect(() => {
    const stored = localStorage.getItem('signalmap_client_id');
    if (stored) {
      idRef.current = stored;
    } else {
      const newId = generateId();
      localStorage.setItem('signalmap_client_id', newId);
      idRef.current = newId;
    }
  }, []);

  return idRef.current;
}