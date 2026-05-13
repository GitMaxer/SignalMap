import React, { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';
import { Signal } from '../types';

interface HeatmapLayerProps {
  signals: Signal[];
  visible: boolean;
}

export const HeatmapLayer: React.FC<HeatmapLayerProps> = ({
  signals,
  visible,
}) => {
  const map = useMap();
  const heatRef = useRef<L.HeatLayer | null>(null);

  useEffect(() => {
    if (heatRef.current) {
      map.removeLayer(heatRef.current);
      heatRef.current = null;
    }

    if (!visible || signals.length === 0) return;

    const points: [number, number, number][] = signals.map((s) => [
      s.lat,
      s.lng,
      Math.min(1, s.trust / 5),
    ]);

    heatRef.current = L.heatLayer(points, {
      radius: 30,
      blur: 20,
      maxZoom: 17,
      max: 1.0,
      gradient: {
        0.0: 'rgba(0, 230, 118, 0)',
        0.3: 'rgba(0, 230, 118, 0.3)',
        0.6: 'rgba(255, 171, 0, 0.5)',
        0.8: 'rgba(255, 109, 0, 0.6)',
        1.0: 'rgba(255, 23, 68, 0.7)',
      },
    }).addTo(map);

    return () => {
      if (heatRef.current) {
        map.removeLayer(heatRef.current);
        heatRef.current = null;
      }
    };
  }, [map, signals, visible]);

  return null;
};