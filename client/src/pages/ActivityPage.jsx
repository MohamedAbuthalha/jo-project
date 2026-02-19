import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";

export function ActivityPage() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/activity", { params: { page } });
        if (!mounted) return;
        setLogs(res.data.data);
        setPagination(res.data.pagination);
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || "Failed to load activity logs");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [page]);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <h2 style={{ marginBottom: 4 }}>Activity</h2>
        <p style={{ marginTop: 0, color: "#64748b" }}>Audit key actions across the system.</p>
      </div>

      <ErrorBanner message={error} />
      {loading && <Spinner label="Loading activity..." />}

      {!loading && logs.length > 0 && (
        <div
          style={{
            borderRadius: 16,
            border: "1px solid #e2e8f0",
            background: "white",
            overflow: "hidden"
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead style={{ background: "#f8fafc", textAlign: "left" }}>
              <tr>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>When</th>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Actor</th>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id}>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>
                    {log.actor?.name || "System"}
                  </td>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>{log.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, fontSize: 13 }}>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            style={{
              padding: "6px 10px",
              borderRadius: 999,
              border: "1px solid #cbd5e1",
              background: page <= 1 ? "#e5e7eb" : "white",
              cursor: page <= 1 ? "not-allowed" : "pointer"
            }}
          >
            Previous
          </button>
          <div style={{ alignSelf: "center", color: "#64748b" }}>
            Page {pagination.page} of {pagination.totalPages}
          </div>
          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            style={{
              padding: "6px 10px",
              borderRadius: 999,
              border: "1px solid #cbd5e1",
              background: page >= pagination.totalPages ? "#e5e7eb" : "white",
              cursor: page >= pagination.totalPages ? "not-allowed" : "pointer"
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

