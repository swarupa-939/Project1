import React, { useState, useEffect } from 'react';

export default function DynamicRenderer({ socket }) {
  const [htmlContent, setHtmlContent] = useState(null);

  useEffect(() => {
    // Robust extraction: handles nested ref scenarios perfectly
    let activeSocket = socket;
    if (socket && 'current' in socket) {
      activeSocket = socket.current;
    }
    
    // Fallback check if it was deeply nested
    if (activeSocket && 'current' in activeSocket) {
      activeSocket = activeSocket.current;
    }

    if (!activeSocket || typeof activeSocket.addEventListener !== 'function') {
      console.log("⏳ Waiting for valid WebSocket instance connection...");
      return;
    }

    console.log("🔌 DynamicRenderer successfully attached listener to socket!");

    const handleMessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'UI_MUTATION') {
          setHtmlContent(data.code);
        }
      } catch (err) {
        console.error('Frontend rendering failure:', err);
      }
    };

    activeSocket.addEventListener('message', handleMessage);
    return () => activeSocket.removeEventListener('message', handleMessage);
  }, [socket]);

  if (!htmlContent) return null;

  return (
    <div style={{ marginTop: '24px', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <h3 style={{ color: '#059669', fontSize: '14px', margin: '0 0 8px 0' }}>✨ Adaptive Interface Triggered</h3>
      <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
    </div>
  );
}