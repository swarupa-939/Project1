import React from 'react';
import { useTelemetry } from './useTelemetry';

function App() {
  // Direct interaction streaming link targeting backend local engine port 8080
  useTelemetry('ws://localhost:8080'); 

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontFamily: 'sans-serif', background: '#f3f4f6' }}>
      <h1 style={{ color: '#1f2937' }}>AuraGen Telemetry App</h1>
      <p style={{ color: '#4b5563' }}>Move your cursor quickly or click repeatedly to test user cognitive load streams.</p>
      <button style={{ padding: '12px 24px', fontSize: '16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
        Interactive Portal Form
      </button>
    </div>
  );
}

export default App;