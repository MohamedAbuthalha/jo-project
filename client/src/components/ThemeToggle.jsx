import React from "react";
import { useTheme } from "../contexts/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      style={{
        padding: 6,
        borderRadius: 999,
        border: "1px solid var(--border)",
        background: "transparent",
        color: "inherit",
        fontSize: 12,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 6
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 16,
          height: 16,
          borderRadius: "999px",
          background: "var(--accent)"
        }}
      />
      <span>{theme === "dark" ? "Dark" : "Light"}</span>
    </button>
  );
}

