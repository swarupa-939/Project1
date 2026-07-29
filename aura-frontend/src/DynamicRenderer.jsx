import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DynamicRenderer({ socketRef }) {
  const [dynamicComponent, setDynamicComponent] = useState(null);

  useEffect(() => {
    const checkSocket = setInterval(() => {
      if (socketRef.current) {
        const socket = socketRef.current;

        const handleMessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'UI_OPTIMIZATION_PAYLOAD' || data.type === 'UI_MUTATION') {
              // Line 16 Integration
              const uiPayload = data;

              console.log("🎨 [DynamicRenderer] Received UI payload!", uiPayload);

              const htmlContent = uiPayload.htmlSnippet || uiPayload.code;
              setDynamicComponent(
                <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
              );
            }
          } catch (err) {
            console.error("❌ [DynamicRenderer] Error parsing message:", err);
          }
        };

        socket.addEventListener('message', handleMessage);
        clearInterval(checkSocket);
      }
    }, 200);

    return () => clearInterval(checkSocket);
  }, [socketRef]);

  if (!dynamicComponent) return null;

  return (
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
  );
}