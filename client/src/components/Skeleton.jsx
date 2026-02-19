import React from "react";

export function Skeleton({ height = 16, width = "100%", radius = 8 }) {
  return (
    <div
      style={{
        background: "#e2e8f0",
        borderRadius: radius,
        height,
        width,
        animation: "pulse 1.4s ease-in-out infinite",
        opacity: 0.9
      }}
    >
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.9; }
        }
      `}</style>
    </div>
  );
}

