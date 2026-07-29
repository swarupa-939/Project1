import React, { useState, useRef, useEffect } from 'react';
import DynamicRenderer from './DynamicRenderer';

export default function App() {
  // ---------------------------------------------------------------------------
  // 1. STATE & REFS
  // ---------------------------------------------------------------------------
  const [clickCount, setClickCount] = useState(0);
  const [formData, setFormData] = useState({ name: '', amount: '', purpose: '' });
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  // ---------------------------------------------------------------------------
  // 2. WEBSOCKET EFFECT & EVENT LISTENERS
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8080');
    socketRef.current = socket;

    socket.onopen = () => {
      console.log('⚡ Connected to Telemetry Server');
      setIsConnected(true);
    };

    // Receive incoming WebSocket payload/telemetry responses
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('📡 Message from server:', data);
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
      }
    };

    socket.onerror = (error) => {
      console.error('❌ WebSocket Error:', error);
    };

    socket.onclose = () => {
      console.log('❌ Disconnected from Telemetry Server');
      setIsConnected(false);
    };

    // Clean up socket on unmount
    return () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.close();
      } else if (socket.readyState === WebSocket.CONNECTING) {
        socket.onopen = () => socket.close();
      }
    };
  }, []);

  // ---------------------------------------------------------------------------
  // 3. EVENT HANDLERS & HELPERS
  // ---------------------------------------------------------------------------
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFrustratedClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);

    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: 'CLICK_METRICS',
          rageClicks: newCount,
          clicks: newCount,
          timestamp: Date.now(),
          preservedState: formData
        })
      );
    }
  };

  // ---------------------------------------------------------------------------
  // 4. JSX RENDER
  // ---------------------------------------------------------------------------
  return (
    <div style={{ padding: '32px', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      {/* Header & Status Indicator */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>AuraGen Financial Portal</h1>
        <span
          style={{
            fontSize: '12px',
            fontWeight: 'bold',
            padding: '4px 8px',
            borderRadius: '12px',
            backgroundColor: isConnected ? '#dcfce7' : '#fee2e2',
            color: isConnected ? '#15803d' : '#b91c1c'
          }}
        >
          {isConnected ? '● Connected' : '○ Disconnected'}
        </span>
      </div>

      <p style={{ color: '#666', fontSize: '14px', marginTop: '-10px' }}>
        Contextual State Preservation & Animated UI Morphing
      </p>

      {/* Form Fields */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="e.g. Ashok"
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Transfer Amount ($)</label>
          <input
            type="text"
            name="amount"
            value={formData.amount}
            onChange={handleInputChange}
            placeholder="e.g. 20000"
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
        </div>

        {/* Added missing Purpose input field corresponding to formData state */}
        <div>
          <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Transfer Purpose</label>
          <input
            type="text"
            name="purpose"
            value={formData.purpose}
            onChange={handleInputChange}
            placeholder="e.g. Vendor Payment"
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
        </div>
      </div>

      {/* Trigger Button */}
      <button
        onClick={handleFrustratedClick}
        style={{
          width: '100%',
          padding: '10px',
          backgroundColor: '#2563eb',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontWeight: 'bold'
        }}
      >
        Submit Transfer (Clicks: {clickCount})
      </button>

      {/* Dynamic Animated UI Renderer */}
      <DynamicRenderer socketRef={socketRef} />
    </div>
  );
}