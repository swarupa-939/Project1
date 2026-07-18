//AuraGen Frontend Dashboard
import React, { useState } from 'react';
import { useTelemetry } from './useTelemetry';
import DynamicRenderer from './DynamicRenderer';

function App() {
  // Add a simple state to track click metrics locally
  const [clickCount, setClickCount] = useState(0);
  
  // Capture the websocket connection returned from your telemetry hook
  const socketRef = useTelemetry('ws://localhost:8080');

  const handleButtonClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);

    // Get the underlying native WebSocket object
    const activeSocket = socketRef?.current ? socketRef.current : socketRef;

    // Send the metrics upstream immediately on click
    if (activeSocket && activeSocket.readyState === 1) {
      activeSocket.send(JSON.stringify({
        type: 'CLICK_METRICS',
        rageClicks: newCount,
        timestamp: Date.now()
      }));
    }
  };

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'center', 
      alignItems: 'center',
      gap: '12px'
    }}>
      <h1 style={{ color: '#1f2937', margin: 0 }}>AuraGen Telemetry App</h1>
      <p style={{ color: '#4b5563', margin: 0 }}>Move your cursor quickly or click repeatedly to test.</p>
      
      {/* ADDED: onClick event handler to trigger the telemetry engine */}
      <button 
        onClick={handleButtonClick}
        style={{ padding: '12px 24px', fontSize: '16px', cursor: 'pointer', marginTop: '12px' }}
      >
        Interactive Portal Form {clickCount > 0 && `(${clickCount})`}
      </button>

      {/* Inject the dynamic shell right here and pass the socket down */}
      <DynamicRenderer socket={socketRef} />
    </div>
  );
}

export default App;