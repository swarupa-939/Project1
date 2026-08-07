import React, { useState, useEffect, Component } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Week 4: Error Boundary Component to prevent app crashes on invalid dynamic rendering
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("❌ [DynamicRenderer ErrorBoundary] Render Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 border border-yellow-500 bg-yellow-50 rounded-lg text-yellow-800 my-4 shadow-sm">
          <h3 className="font-bold text-base mb-1">Notice</h3>
          <p className="text-sm">
            We encountered an issue updating the interface automatically. Reverting to standard mode.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="mt-3 px-3 py-1 bg-yellow-600 text-white rounded text-xs font-medium hover:bg-yellow-700 transition"
          >
            Reset View
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function DynamicRenderer({ socketRef }) {
  const [dynamicComponent, setDynamicComponent] = useState(null);

  useEffect(() => {
    let socketInstance = null;
    let handleMessage = null;

    const checkSocket = setInterval(() => {
      if (socketRef.current) {
        socketInstance = socketRef.current;

        handleMessage = (event) => {
          try {
            const data = JSON.parse(event.data);

            // 1. Handle Successful UI Payload / Mutation
            if (data.type === 'UI_OPTIMIZATION_PAYLOAD' || data.type === 'UI_MUTATION') {
              const uiPayload = data;
              
              // Clean Log: Logs only summary info and reason to prevent raw string expansion in console
              console.log("🎨 [DynamicRenderer] Received UI payload! Reason:", uiPayload.reason || "Friction detected");

              const htmlContent = uiPayload.htmlSnippet || uiPayload.code;
              setDynamicComponent(
                <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
              );
            } 
            // 2. Week 4: Handle Graceful Fallback Signals from Backend
            else if (data.type === 'UI_FALLBACK') {
              console.warn("⚠️ [DynamicRenderer] Received fallback signal from server:", data.message || "Using fallback schema");
              
              setDynamicComponent(
                <div className="p-4 border border-blue-500 bg-blue-50 rounded-lg text-blue-900 my-4">
                  <h4 className="font-bold text-sm">Step-by-Step Wizard (Fallback)</h4>
                  <p className="text-xs mt-1">Please complete the form using the simplified view.</p>
                </div>
              );
            }
          } catch (err) {
            console.error("❌ [DynamicRenderer] Error parsing message:", err);
          }
        };

        // Attach listener ONLY ONCE once the socket connection is ready
        socketInstance.addEventListener('message', handleMessage);
        
        // Stop polling interval immediately
        clearInterval(checkSocket);
      }
    }, 200);

    // Cleanup interval and event listener on component unmount
    return () => {
      clearInterval(checkSocket);
      if (socketInstance && handleMessage) {
        socketInstance.removeEventListener('message', handleMessage);
      }
    };
  }, [socketRef]);

  if (!dynamicComponent) return null;

  return (
    <ErrorBoundary>
      <AnimatePresence mode="wait">
        <motion.div
          key="dynamic-ui"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -15 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {dynamicComponent}
        </motion.div>
      </AnimatePresence>
    </ErrorBoundary>
  );
}