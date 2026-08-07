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
      
      // Capture context state sent from the frontend
      const preservedState = data.preservedState || {};

      if (data.type === 'MOUSE_METRICS') {
        cognitiveFrictionBuffer.push(data.velocity);
        if (cognitiveFrictionBuffer.length > 50) cognitiveFrictionBuffer.shift();
        const avgVelocity = cognitiveFrictionBuffer.reduce((a, b) => a + b, 0) / cognitiveFrictionBuffer.length;
        
        if (avgVelocity > 5.0) { 
          triggerLocalUIHealing(ws, "High cursor speed detected", preservedState);
        }
      }

      // Updated listener to support both CLICK_METRICS and TELEMETRY_EVENT
      if ((data.type === 'CLICK_METRICS' && data.rageClicks >= 3) || (data.type === 'TELEMETRY_EVENT' && data.clicks >= 3)) {
        console.log('🚨 High Cognitive Friction Detected via Rage Clicks!');
        console.log('📦 Retained Context Form State:', preservedState);
        triggerLocalUIHealing(ws, "Rage clicks detected", preservedState);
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

function triggerLocalUIHealing(ws, reason, preservedState = {}) {
  console.log(`🤖 Local Simulation Engine Triggered: ${reason}. Sending optimized UI...`);
  
  try {
    // Extract user details from preserved state context
    const userName = preservedState.name || 'Valued User';
    const userAmount = preservedState.amount || 'N/A';

    // Week 3 Context-Aware Adaptive UI Component
    const mockReactComponent = `
      <div style="padding: 24px; background-color: #0f172a; border-radius: 12px; border: 1px solid #10b981; margin-top: 16px; max-width: 420px; width: 100%; text-align: left; color: #ffffff;">
        <div style="font-size: 18px; font-weight: bold; color: #34d399; margin-bottom: 6px;">✨ Step-by-Step Wizard</div>
        <p style="color: #94a3b8; font-size: 13px; margin: 0 0 14px 0;">
          Welcome back, <strong>${userName}</strong>! We preserved your pending amount of <strong>${userAmount}</strong>.
        </p>
        <div style="padding: 12px; background-color: #1e293b; border-radius: 8px; border: 1px solid #334155; margin-bottom: 12px;">
          <span style="font-size: 12px; color: #cbd5e1; font-weight: 600;">Step 1 of 2: Confirm Destination</span>
        </div>
      </div>
    `;

    // AST Safety & Syntax Validation
    const validationResult = validateAndCompileAST(mockReactComponent);

    if (!validationResult.valid) {
      throw new Error(`AST Safety Check Failed: ${validationResult.error}`);
    }

    console.log(`✅ Code Check Passed: ${validationResult.message}`);

    if (ws.readyState === 1) { // WebSocket.OPEN
      ws.send(JSON.stringify({ 
        status: 'success',
        type: 'UI_OPTIMIZATION_PAYLOAD',
        htmlSnippet: mockReactComponent,
        code: mockReactComponent,
        reason: reason 
      }));
    }
  } catch (error) {
    console.error("❌ LLM Generation or AST Compilation Failed:", error.message);

    // Week 4 Fallback Handling
    if (ws.readyState === 1) {
      ws.send(JSON.stringify({
        status: 'fallback',
        type: 'UI_FALLBACK',
        message: 'Code generation failed, using default step-by-step fallback schema.',
        fallbackData: { useStaticWizard: true }
      }));
    }
  }
}