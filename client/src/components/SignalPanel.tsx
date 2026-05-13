import React from 'react';
import { useSignalContext } from '../context/SignalContext';
import { CategoryFilter } from './CategoryFilter';
import { TrustBadge } from './TrustBadge';
import { getCategoryColor, getCategoryIcon } from '../utils/colors';
import { formatAge, getFreshnessColor } from '../utils/decay';
import { Signal, CATEGORY_LABELS } from '../types';

const SignalCard: React.FC<{
  signal: Signal;
  onConfirm: () => void;
  canConfirm: boolean;
}> = ({ signal, onConfirm, canConfirm }) => {
  const freshnessColor = getFreshnessColor(
    signal.createdAt
  );

  return (
    <div
      className="signal-card"
      style={{ borderLeftColor: getCategoryColor(signal.category) }}
    >
      <div className="signal-card-top">
        <span className="signal-card-icon">
          {getCategoryIcon(signal.category)}
        </span>
        <span className="signal-card-category">
          {CATEGORY_LABELS[signal.category]}
        </span>
        <span
          className="signal-card-freshness"
          style={{ color: freshnessColor }}
        >
          ● {formatAge(signal.createdAt)}
        </span>
      </div>

      {signal.note && (
        <p className="signal-card-note">{signal.note}</p>
      )}

      <div className="signal-card-bottom">
        <TrustBadge
          trust={signal.trust}
          confirmations={signal.confirmations}
        />
        {canConfirm && (
          <button className="confirm-btn" onClick={onConfirm}>
            + Confirm
          </button>
        )}
      </div>
    </div>
  );
};

export const SignalPanel: React.FC = () => {
  const {
    signals,
    filters,
    confirmSignal,
    clientId,
    setMinTrust,
    toggleHeatmap,
  } = useSignalContext();

  const filtered = signals.filter((s) => {
    if (!filters.categories.has(s.category)) return false;
    if (s.trust < filters.minTrust) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <aside className="signal-panel">
      <CategoryFilter />

      <div className="panel-controls">
        <div className="trust-slider">
          <label>Min Trust: {filters.minTrust.toFixed(1)}</label>
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            value={filters.minTrust}
            onChange={(e) => setMinTrust(parseFloat(e.target.value))}
          />
        </div>

        <button
          className={`heatmap-toggle ${filters.showHeatmap ? 'active' : ''}`}
          onClick={toggleHeatmap}
        >
          {filters.showHeatmap ? '● Heatmap ON' : '○ Heatmap OFF'}
        </button>
      </div>

      <div className="signal-list">
        <h3 className="list-title">
          Signals <span className="list-count">{sorted.length}</span>
        </h3>
        {sorted.length === 0 ? (
          <p className="list-empty">No signals match filters</p>
        ) : (
          sorted.map((s) => (
            <SignalCard
              key={s.id}
              signal={s}
              onConfirm={() => confirmSignal(s.id).catch(console.error)}
              canConfirm={!s.clientFingerprints.includes(clientId)}
            />
          ))
        )}
      </div>
    </aside>
  );
};