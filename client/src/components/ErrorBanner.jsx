import React from "react";

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      style={{
        padding: "10px 12px",
        borderRadius: 10,
        background: "#fee2e2",
        color: "#7f1d1d",
        border: "1px solid #fecaca"
      }}
    >
      {message}
    </div>
  );
}

