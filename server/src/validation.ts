import { CONFIG } from './config';

export function isInsideVarna(lat: number, lng: number): boolean {
  const [south, west, north, east] = CONFIG.VARNA_BBOX;
  return lat >= south && lat <= north && lng >= west && lng <= east;
}