import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="header-brand">
        <span className="header-logo">◈</span>
        <h1 className="header-title">SignalMap</h1>
        <span className="header-location">VARNA</span>
      </div>
      <div className="header-status">
        <span className="status-dot" />
        <span className="status-text">LIVE</span>
      </div>
    </header>
  );
};