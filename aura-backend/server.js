import { WebSocketServer } from 'ws';
import * as parser from '@babel/parser';
import _traverse from '@babel/traverse';
const traverse = _traverse.default || _traverse;
// Start server on port 8080 to meet telemetry hooks
const wss = new WebSocketServer({ port: 8080 });

let cognitiveFrictionBuffer = [];

wss.on('connection', (ws) => {
  console.log('🔌 Telemetry pipeline connected successfully!');

  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === 'MOUSE_METRICS') {
        cognitiveFrictionBuffer.push(data.velocity);
        if (cognitiveFrictionBuffer.length > 50) cognitiveFrictionBuffer.shift();
        const avgVelocity = cognitiveFrictionBuffer.reduce((a, b) => a + b, 0) / cognitiveFrictionBuffer.length;
        
        if (avgVelocity > 5.0) { 
          triggerLocalUIHealing(ws, "High cursor speed detected");
        }
      }

      if (data.type === 'CLICK_METRICS' && data.rageClicks >= 3) {
        console.log('🚨 High Cognitive Friction Detected via Rage Clicks!');
        triggerLocalUIHealing(ws, "Rage clicks detected");
      }
    } catch (e) {
      console.error("Error parsing message payload:", e.message);
    }
  });
});

/**
 * Week 2 Task: Validates code strings using an Abstract Syntax Tree (AST)
 * to intercept syntax bugs and secure against malicious injection.
 */
function validateAndCompileAST(codeString) {
  try {
    const ast = parser.parse(codeString, {
      sourceType: "module",
      plugins: ["jsx"]
    });

    let isSafe = true;
    let safetyViolationMessage = "";

    traverse(ast, {
      Identifier(path) {
        if (path.node.name === "window" || path.node.name === "document") {
          isSafe = false;
          safetyViolationMessage = "Security block: Window or Document global access detected.";
        }
      },
      JSXIdentifier(path) {
        if (path.node.name.toLowerCase() === "script") {
          isSafe = false;
          safetyViolationMessage = "Security block: Malicious script tag detected in layout generator.";
        }
      }
    });

    if (!isSafe) {
      return { valid: false, error: safetyViolationMessage };
    }

    return { valid: true, message: "AST validated securely!" };
  } catch (error) {
    return { valid: false, error: `Syntax Error: ${error.message}` };
  }
}

function triggerLocalUIHealing(ws, reason) {
  console.log(`🤖 Local Simulation Engine Triggered: ${reason}. Sending optimized UI...`);
  
  const mockReactComponent = `
    <div style="padding: 24px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border: 1px solid #e5e7eb; margin-top: 16px; max-width: 380px; width: 100%; text-align: left;">
      <div style="font-size: 20px; font-weight: 500; color: #000000; margin-bottom: 8px;">Simplified Portal</div>
      <p style="color: #6b7280; margin: 0 0 16px 0;">We noticed some frustration. Here is a streamlined view.</p>
      <div>
        <span style="font-size: 14px; font-weight: bold; color: #2563eb;">Step 1 of 2: Confirmed</span>
      </div>
    </div>
  `;

  const validationResult = validateAndCompileAST(mockReactComponent);

  if (!validationResult.valid) {
    console.error(`❌ UI Blocked! Reason: ${validationResult.error}`);
    return;
  }

  console.log(`✅ Code Check Passed: ${validationResult.message}`);

  if (ws.readyState === 1) { // Check if WebSocket is open before sending
    ws.send(JSON.stringify({ 
      type: 'UI_MUTATION', 
      code: mockReactComponent,
      reason: reason 
    }));
  }
}