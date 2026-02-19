import React from "react";

export function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8, fontSize: 13 }}>
      <button
        type="button"
        disabled={!canPrev}
        onClick={() => canPrev && onPageChange(page - 1)}
        style={{
          padding: "6px 10px",
          borderRadius: 999,
          border: "1px solid #cbd5e1",
          background: canPrev ? "white" : "#e5e7eb",
          cursor: canPrev ? "pointer" : "not-allowed"
        }}
      >
        Previous
      </button>
      <div style={{ alignSelf: "center", color: "#64748b" }}>
        Page {page} of {totalPages}
      </div>
      <button
        type="button"
        disabled={!canNext}
        onClick={() => canNext && onPageChange(page + 1)}
        style={{
          padding: "6px 10px",
          borderRadius: 999,
          border: "1px solid #cbd5e1",
          background: canNext ? "white" : "#e5e7eb",
          cursor: canNext ? "pointer" : "not-allowed"
        }}
      >
        Next
      </button>
    </div>
  );
}

