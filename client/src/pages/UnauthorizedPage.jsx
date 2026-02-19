import React from "react";
import { Link } from "react-router-dom";

export function UnauthorizedPage() {
  return (
    <div style={{ maxWidth: 480, margin: "96px auto", textAlign: "center", padding: 16 }}>
      <h1>Not allowed</h1>
      <p style={{ color: "#64748b" }}>You do not have permission to view this page.</p>
      <div style={{ marginTop: 16 }}>
        <Link to="/" style={{ textDecoration: "none", color: "#0f172a" }}>
          Go back home
        </Link>
      </div>
    </div>
  );
}

