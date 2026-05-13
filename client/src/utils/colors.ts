import { SignalCategory } from '../types';

export const CATEGORY_COLORS: Record<SignalCategory, string> = {
  police_patrol: '#448aff',
  foot_patrol: '#00e676',
  bicycle_patrol: '#00bcd4',
  incident: '#ff1744',
  roadblock: '#ff9100',
  protest: '#ffea00',
  temporary_restriction: '#ff6d00',
  checkpoint: '#b388ff',
  k9_unit: '#8d6e63',
  tactical_unit: '#90a4ae',
};

export const CATEGORY_ICONS: Record<SignalCategory, string> = {
  police_patrol: '🚔',
  foot_patrol: '🚶',
  bicycle_patrol: '🚲',
  incident: '⚠',
  roadblock: '🚧',
  protest: '✊',
  temporary_restriction: '⏳',
  checkpoint: '🛑',
  k9_unit: '🐕',
  tactical_unit: '🛡',
};

export function getCategoryColor(category: SignalCategory): string {
  return CATEGORY_COLORS[category] || '#90a4ae';
}

export function getCategoryIcon(category: SignalCategory): string {
  return CATEGORY_ICONS[category] || '📍';
}