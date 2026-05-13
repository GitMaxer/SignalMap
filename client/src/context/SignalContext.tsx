import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Signal, FilterState, SignalCategory, SIGNAL_CATEGORIES } from '../types';
import { useSocket } from '../hooks/useSocket';
import { useClientId } from '../hooks/useClientId';

interface SignalContextValue {
  signals: Signal[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  toggleCategory: (category: SignalCategory) => void;
  setMinTrust: (trust: number) => void;
  toggleHeatmap: () => void;
  createSignal: (category: SignalCategory, lat: number, lng: number, note?: string) => Promise<Signal>;
  confirmSignal: (signalId: string) => Promise<void>;
  loading: boolean;
  clientId: string;
}

const SignalContext = createContext<SignalContextValue | null>(null);

export function SignalProvider({ children }: { children: React.ReactNode }) {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);
  const clientId = useClientId();

  const [filters, setFilters] = useState<FilterState>({
    categories: new Set(SIGNAL_CATEGORIES),
    minTrust: 0,
    showHeatmap: false,
  });

  // Fetch initial signals
  useEffect(() => {
    fetch('/api/signals')
      .then((r) => r.json())
      .then((data: Signal[]) => {
        setSignals(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch signals:', err);
        setLoading(false);
      });
  }, []);

  // Real-time updates
  useSocket({
    onSignalNew: useCallback((signal: Signal) => {
      setSignals((prev) => {
        if (prev.find((s) => s.id === signal.id)) return prev;
        return [...prev, signal];
      });
    }, []),
    onSignalUpdated: useCallback((signal: Signal) => {
      setSignals((prev) =>
        prev.map((s) => (s.id === signal.id ? signal : s))
      );
    }, []),
    onSignalRemoved: useCallback((signalId: string) => {
      setSignals((prev) => prev.filter((s) => s.id !== signalId));
    }, []),
  });

  const toggleCategory = useCallback((category: SignalCategory) => {
    setFilters((prev) => {
      const next = new Set(prev.categories);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return { ...prev, categories: next };
    });
  }, []);

  const setMinTrust = useCallback((trust: number) => {
    setFilters((prev) => ({ ...prev, minTrust: trust }));
  }, []);

  const toggleHeatmap = useCallback(() => {
    setFilters((prev) => ({ ...prev, showHeatmap: !prev.showHeatmap }));
  }, []);

  const createSignal = useCallback(
    async (category: SignalCategory, lat: number, lng: number, note?: string): Promise<Signal> => {
      const res = await fetch('/api/signals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          lat,
          lng,
          note,
          clientFingerprint: clientId,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create signal');
      }
      const signal: Signal = await res.json();
      setSignals((prev) => [...prev, signal]);
      return signal;
    },
    [clientId]
  );

  const confirmSignal = useCallback(
    async (signalId: string): Promise<void> => {
      const res = await fetch(`/api/signals/${signalId}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientFingerprint: clientId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to confirm');
      }
      const updated: Signal = await res.json();
      setSignals((prev) =>
        prev.map((s) => (s.id === updated.id ? updated : s))
      );
    },
    [clientId]
  );

  return (
    <SignalContext.Provider
      value={{
        signals,
        filters,
        setFilters,
        toggleCategory,
        setMinTrust,
        toggleHeatmap,
        createSignal,
        confirmSignal,
        loading,
        clientId,
      }}
    >
      {children}
    </SignalContext.Provider>
  );
}

export function useSignalContext(): SignalContextValue {
  const ctx = useContext(SignalContext);
  if (!ctx) throw new Error('useSignalContext must be used within SignalProvider');
  return ctx;
}