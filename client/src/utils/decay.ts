import { FreshnessLevel } from '../types';

export function getFreshness(createdAt: number): FreshnessLevel {
  const ageMs = Date.now() - createdAt;
  const ageMinutes = ageMs / 60_000;

  if (ageMinutes < 60) return 'fresh';
  if (ageMinutes < 180) return 'recent';
  if (ageMinutes < 360) return 'aging';
  return 'stale';
}

export function getFreshnessColor(level: FreshnessLevel): string {
  switch (level) {
    case 'fresh':
      return '#00e676';
    case 'recent':
      return '#ffab00';
    case 'aging':
      return '#ff6d00';
    case 'stale':
      return '#ff1744';
  }
}

export function formatAge(createdAt: number): string {
  const ageMs = Date.now() - createdAt;
  const minutes = Math.floor(ageMs / 60_000);
  const hours = Math.floor(minutes / 60);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ${minutes % 60}m ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}