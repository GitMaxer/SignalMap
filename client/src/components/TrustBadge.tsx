import React from 'react';

interface TrustBadgeProps {
  trust: number;
  confirmations: number;
}

export const TrustBadge: React.FC<TrustBadgeProps> = ({ trust, confirmations }) => {
  const getTrustColor = (t: number): string => {
    if (t >= 7) return '#00e676';
    if (t >= 4) return '#ffab00';
    if (t >= 2) return '#ff6d00';
    return '#ff1744';
  };

  const getTrustLabel = (t: number): string => {
    if (t >= 8) return 'HIGH';
    if (t >= 5) return 'MEDIUM';
    if (t >= 2) return 'LOW';
    return 'MINIMAL';
  };

  return (
    <div
      className="trust-badge"
      style={{ borderColor: getTrustColor(trust) }}
      title={`${confirmations} confirmation${confirmations !== 1 ? 's' : ''}`}
    >
      <span
        className="trust-indicator"
        style={{ backgroundColor: getTrustColor(trust) }}
      />
      <span className="trust-label">{getTrustLabel(trust)}</span>
      <span className="trust-value">{trust.toFixed(1)}</span>
    </div>
  );
};