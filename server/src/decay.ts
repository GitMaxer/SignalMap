import { Signal } from './types';
import { getActiveSignals, updateSignal, removeSignal } from './store';

const DECAY_INTERVAL_MS = 60_000;
const DECAY_GRACE_PERIOD_MS = 2 * 60 * 60 * 1000;
const DECAY_RATE_PER_HOUR = 0.5;
const MAX_SIGNAL_AGE_MS = 24 * 60 * 60 * 1000;

let decayTimer: ReturnType<typeof setInterval> | null = null;

function applyDecay(signal: Signal): Signal {
  const now = Date.now();
  const age = now - signal.createdAt;

  if (age <= DECAY_GRACE_PERIOD_MS) return signal;

  const hoursSinceGrace = (age - DECAY_GRACE_PERIOD_MS) / (60 * 60 * 1000);
  const decayAmount = hoursSinceGrace * DECAY_RATE_PER_HOUR;
  const newTrust = Math.max(0, signal.trust - decayAmount);

  return { ...signal, trust: Math.round(newTrust * 100) / 100, updatedAt: now };
}

function tick(): void {
  const now = Date.now();
  const active = getActiveSignals();
  let updatedCount = 0;
  let removedCount = 0;

  for (const signal of active) {
    const decayed = applyDecay(signal);
    const age = now - signal.createdAt;

    if (decayed.trust <= 0 || age >= MAX_SIGNAL_AGE_MS) {
      removeSignal(signal.id);
      removedCount++;
    } else if (decayed.trust !== signal.trust) {
      updateSignal(decayed);
      updatedCount++;
    }
  }

  if (updatedCount > 0 || removedCount > 0) {
    console.log(
      `[decay] tick: ${updatedCount} updated, ${removedCount} removed, ` +
        `${getActiveSignals().length} active`
    );
  }
}

export function startDecayLoop(): void {
  if (decayTimer) return;
  tick();
  decayTimer = setInterval(tick, DECAY_INTERVAL_MS);
  console.log('[decay] Decay loop started');
}

export function stopDecayLoop(): void {
  if (decayTimer) {
    clearInterval(decayTimer);
    decayTimer = null;
  }
}