import React from "react";

export function EmptyState({ title, description, action }) {
  return (
    <div
      style={{
        padding: 20,
        borderRadius: 16,
        border: "1px dashed #cbd5e1",
        background: "white",
        color: "#64748b",
        textAlign: "center"
      }}
    >
      <h3 style={{ marginTop: 0, marginBottom: 4 }}>{title}</h3>
      {description && <p style={{ marginTop: 0, marginBottom: 8 }}>{description}</p>}
      {action}
    </div>
  );
}

