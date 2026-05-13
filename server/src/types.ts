export type SignalCategory =
  | 'police_patrol'
  | 'foot_patrol'
  | 'bicycle_patrol'
  | 'incident'
  | 'roadblock'
  | 'protest'
  | 'temporary_restriction'
  | 'checkpoint'
  | 'k9_unit'
  | 'tactical_unit';

export const SIGNAL_CATEGORIES: SignalCategory[] = [
  'police_patrol',
  'foot_patrol',
  'bicycle_patrol',
  'incident',
  'roadblock',
  'protest',
  'temporary_restriction',
  'checkpoint',
  'k9_unit',
  'tactical_unit',
];

export const CATEGORY_LABELS: Record<SignalCategory, string> = {
  police_patrol: 'Police Patrol',
  foot_patrol: 'Foot Patrol',
  bicycle_patrol: 'Bicycle Patrol',
  incident: 'Incident',
  roadblock: 'Roadblock',
  protest: 'Protest',
  temporary_restriction: 'Temporary Restriction',
  checkpoint: 'Checkpoint',
  k9_unit: 'K9 Unit',
  tactical_unit: 'Tactical Unit',
};

export interface Signal {
  id: string;
  category: SignalCategory;
  lat: number;
  lng: number;
  trust: number;
  confirmations: number;
  createdAt: number;
  updatedAt: number;
  note?: string;
  clientFingerprints: string[];
}

export interface CreateSignalPayload {
  category: SignalCategory;
  lat: number;
  lng: number;
  note?: string;
  clientFingerprint: string;
}

export interface ConfirmSignalPayload {
  clientFingerprint: string;
}

export interface SignalUpdateEvent {
  type: 'new' | 'updated' | 'removed';
  signal: Signal | { id: string };
}