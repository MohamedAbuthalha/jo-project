import React from "react";

export function Spinner({ label = "Loading..." }) {
  return (
    <div style={{ padding: 16, display: "flex", alignItems: "center", gap: 10 }}>
      <div
        aria-hidden="true"
        style={{
          width: 18,
          height: 18,
          borderRadius: "50%",
          border: "2px solid #cbd5e1",
          borderTopColor: "#334155",
          animation: "spin 0.8s linear infinite"
        }}
      />
      <span style={{ color: "#334155" }}>{label}</span>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

