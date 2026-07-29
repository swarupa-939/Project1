import { useEffect, useRef } from 'react';

export const useTelemetry = (wsUrl) => {
  const ws = useRef(null);
  const metrics = useRef({
    lastX: 0,
    lastY: 0,
    lastTime: Date.now(),
    clicks: 0,
    rageClicks: 0,
    lastClickTime: 0,
  });

  useEffect(() => {
    // Open the WebSocket pipe to stream user session metrics live
    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => console.log('Telemetry pipeline open.');
    ws.current.onclose = () => console.log('Telemetry pipeline closed.');

    const handleMouseMove = (e) => {
      const now = Date.now();
      const dt = now - metrics.current.lastTime;
      
      if (dt > 50) { // Throttle calculations slightly
        const dx = e.clientX - metrics.current.lastX;
        const dy = e.clientY - metrics.current.lastY;
        
        // Calculate velocity (pixels per millisecond)
        const velocity = Math.sqrt(dx * dx + dy * dy) / dt;

        // Send telemetry payload to the engine
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
          ws.current.send(JSON.stringify({
            type: 'MOUSE_METRICS',
            velocity,
            timestamp: now
          }));
        }

        metrics.current.lastX = e.clientX;
        metrics.current.lastY = e.clientY;
        metrics.current.lastTime = now;
      }
    };

    const handleMouseDown = () => {
      const now = Date.now();
      const timeSinceLastClick = now - metrics.current.lastClickTime;

      // Track rapid click patterns (rage clicks)
      if (timeSinceLastClick < 300) {
        metrics.current.rageClicks += 1;
      } else {
        metrics.current.rageClicks = 0;
      }

      metrics.current.lastClickTime = now;

      if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        ws.current.send(JSON.stringify({
          type: 'CLICK_METRICS',
          rageClicks: metrics.current.rageClicks,
          timestamp: now
        }));
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      if (ws.current) ws.current.close();
    };
  }, [wsUrl]);
  return ws;
};