import React, { useState, useCallback } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import { Signal, SignalCategory } from '../types';
import { useSignalContext } from '../context/SignalContext';
import { SignalForm } from './SignalForm';
import { HeatmapLayer } from './HeatmapLayer';
import { getCategoryColor, getCategoryIcon } from '../utils/colors';
import { getFreshnessColor } from '../utils/decay';
import { TrustBadge } from './TrustBadge';

const VARNA_CENTER: [number, number] = [43.2141, 27.9147];
const DEFAULT_ZOOM = 14;

function createDivIcon(category: SignalCategory, freshnessColor: string): L.DivIcon {
  const color = getCategoryColor(category);
  const icon = getCategoryIcon(category);
  return L.divIcon({
    className: 'custom-signal-marker',
    html: `<div class="marker-wrapper" style="
      border-color: ${color};
      box-shadow: 0 0 8px ${freshnessColor}44, 0 0 16px ${color}22;
    ">
      <span class="marker-icon">${icon}</span>
    </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
  });
}

interface MapClickHandlerProps {
  onMapClick: (lat: number, lng: number) => void;
}

const MapClickHandler: React.FC<MapClickHandlerProps> = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

export const MapView: React.FC = () => {
  const {
    signals,
    filters,
    createSignal,
    confirmSignal,
    clientId,
  } = useSignalContext();

  const [placingSignal, setPlacingSignal] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setPlacingSignal({ lat, lng });
  }, []);

  const handleSubmitSignal = useCallback(
    async (category: SignalCategory, note?: string) => {
      if (!placingSignal) return;
      try {
        await createSignal(
          category,
          placingSignal.lat,
          placingSignal.lng,
          note
        );
        setPlacingSignal(null);
      } catch (err) {
        console.error('Failed to create signal:', err);
      }
    },
    [placingSignal, createSignal]
  );

  const filteredSignals = signals.filter((s) => {
    if (!filters.categories.has(s.category)) return false;
    if (s.trust < filters.minTrust) return false;
    return true;
  });

  return (
    <div className="map-container">
      <MapContainer
        center={VARNA_CENTER}
        zoom={DEFAULT_ZOOM}
        className="map-leaflet"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          maxZoom={19}
        />

        <MapClickHandler onMapClick={handleMapClick} />

        <HeatmapLayer
          signals={filteredSignals}
          visible={filters.showHeatmap}
        />

        {filteredSignals.map((signal) => {
          const freshnessColor = getFreshnessColor(signal.createdAt);
          return (
            <Marker
              key={signal.id}
              position={[signal.lat, signal.lng]}
              icon={createDivIcon(signal.category, freshnessColor)}
            >
              <Popup className="signal-popup">
                <div className="popup-content">
                  <div className="popup-header">
                    <span>{getCategoryIcon(signal.category)}</span>
                    <strong>{signal.category.replace(/_/g, ' ')}</strong>
                  </div>
                  {signal.note && (
                    <p className="popup-note">{signal.note}</p>
                  )}
                  <TrustBadge
                    trust={signal.trust}
                    confirmations={signal.confirmations}
                  />
                  {!signal.clientFingerprints.includes(clientId) && (
                    <button
                      className="popup-confirm"
                      onClick={() => confirmSignal(signal.id)}
                    >
                      Confirm
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {placingSignal && (
        <SignalForm
          lat={placingSignal.lat}
          lng={placingSignal.lng}
          onSubmit={handleSubmitSignal}
          onCancel={() => setPlacingSignal(null)}
        />
      )}

      <div className="map-hint">
        Click anywhere on the map to place a signal
      </div>
    </div>
  );
};