import { WebSocketServer } from 'ws';

// Start server on port 8080 to meet telemetry hooks
const wss = new WebSocketServer({ port: 8080 });

let cognitiveFrictionBuffer = [];

wss.on('connection', (ws) => {
  console.log('🔌 Telemetry pipeline connected successfully!');

  ws.on('message', async (message) => {
    const data = JSON.parse(message);
    
    if (data.type === 'MOUSE_METRICS') {
      cognitiveFrictionBuffer.push(data.velocity);
      if (cognitiveFrictionBuffer.length > 50) cognitiveFrictionBuffer.shift();
      const avgVelocity = cognitiveFrictionBuffer.reduce((a, b) => a + b, 0) / cognitiveFrictionBuffer.length;
      
      // If cursor velocity spikes, trigger the layout adapter
      if (avgVelocity > 5.0) { 
        triggerLocalUIHealing(ws, "High cursor speed detected");
      }
    }

    if (data.type === 'CLICK_METRICS' && data.rageClicks >= 3) {
      console.log('🚨 High Cognitive Friction Detected via Rage Clicks!');
      triggerLocalUIHealing(ws, "Rage clicks detected");
    }
  });
});

// Simulates the LangChain AI generating a simplified UI locally
function triggerLocalUIHealing(ws, reason) {
  console.log(`🤖 Local Simulation Engine Triggered: ${reason}. Sending optimized UI...`);
  
  const mockReactComponent = `
    <div className="p-6 bg-white rounded-xl shadow-md max-w-sm mx-auto">
      <div className="text-xl font-medium text-black">Simplified Portal</div>
      <p className="text-gray-500">We noticed some frustration. Here is a streamlined view.</p>
      <div className="mt-4">
        <span className="text-sm font-bold text-blue-600">Step 1 of 2: Confirmed</span>
      </div>
    </div>
  `;

  ws.send(JSON.stringify({ 
    type: 'UI_MUTATION', 
    code: mockReactComponent,
    reason: reason 
  }));
}
