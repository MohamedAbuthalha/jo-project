import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { useNotification } from "../contexts/NotificationContext";
import { ROLES } from "../lib/roles";

export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const { notify } = useNotification();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/users", { params: { page } });
        if (!mounted) return;
        setUsers(res.data.data);
        setPagination(res.data.pagination);
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || "Failed to load users");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [page]);

  const updateUser = async (id, changes) => {
    try {
      const res = await api.patch(`/users/${id}`, changes);
      setUsers((prev) => prev.map((u) => (u.id === id || u._id === id ? { ...u, ...res.data } : u)));
      notify("User updated", "success");
    } catch (e) {
      notify(e?.response?.data?.message || "Failed to update user", "error");
    }
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <h2 style={{ marginBottom: 4 }}>Users</h2>
        <p style={{ marginTop: 0, color: "#64748b" }}>Manage roles and access for your team.</p>
      </div>

      <ErrorBanner message={error} />
      {loading && <Spinner label="Loading users..." />}

      {!loading && users.length > 0 && (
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
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Name</th>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Email</th>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Role</th>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id || u.id}>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>{u.name}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>{u.email}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>
                    <select
                      defaultValue={u.role}
                      onChange={(e) => updateUser(u._id || u.id, { role: e.target.value })}
                      style={{ padding: 6, borderRadius: 999, border: "1px solid #cbd5e1", fontSize: 13 }}
                    >
                      <option value={ROLES.ADMIN}>Admin</option>
                      <option value={ROLES.EDITOR}>Editor</option>
                      <option value={ROLES.VIEWER}>Viewer</option>
                    </select>
                  </td>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                      <input
                        type="checkbox"
                        defaultChecked={u.isActive}
                        onChange={(e) => updateUser(u._id || u.id, { isActive: e.target.checked })}
                      />
                      <span>{u.isActive ? "Active" : "Suspended"}</span>
                    </label>
                  </td>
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

