import React from "react";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div style={{ maxWidth: 480, margin: "96px auto", textAlign: "center", padding: 16 }}>
      <h1>Page not found</h1>
      <p style={{ color: "#64748b" }}>The page you are looking for does not exist.</p>
      <div style={{ marginTop: 16 }}>
        <Link to="/" style={{ textDecoration: "none", color: "#0f172a" }}>
          Back to home
        </Link>
      </div>
    </div>
  );
}

