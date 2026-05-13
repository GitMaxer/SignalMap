import React from 'react';
import { SignalProvider } from './context/SignalContext';
import { Header } from './components/Header';
import { MapView } from './components/MapView';
import { SignalPanel } from './components/SignalPanel';
import './App.css';

const App: React.FC = () => {
  return (
    <SignalProvider>
      <div className="app">
        <Header />
        <main className="main-layout">
          <MapView />
          <SignalPanel />
        </main>
      </div>
    </SignalProvider>
  );
};

export default App;