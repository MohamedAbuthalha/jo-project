import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { Pagination } from "../components/Pagination";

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
            padding: 16
          }}
        >
          <div
            style={{
              position: "relative",
              paddingLeft: 18
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 6,
                top: 0,
                bottom: 0,
                width: 2,
                background: "#e2e8f0"
              }}
            />
            {logs.map((log) => (
              <div
                key={log._id}
                style={{
                  position: "relative",
                  paddingLeft: 12,
                  marginBottom: 12
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: -2,
                    top: 5,
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    background: "#0f172a"
                  }}
                />
                <div style={{ fontSize: 13, color: "#64748b" }}>
                  {new Date(log.createdAt).toLocaleString()} · {log.actor?.name || "System"}
                </div>
                <div style={{ fontSize: 14, color: "#0f172a" }}>{log.action}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {pagination && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={(next) => setPage(next)}
        />
      )}
    </div>
  );
}

