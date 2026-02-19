import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { useNotification } from "../contexts/NotificationContext";
import { useAuth } from "../contexts/AuthContext";
import { ROLES } from "../lib/roles";

export function CategoriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const { notify } = useNotification();
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/categories");
      setItems(res.data || []);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await api.post("/categories", {
        name: newName.trim(),
        description: newDescription.trim() || undefined
      });
      setItems((prev) => [res.data, ...prev]);
      setNewName("");
      setNewDescription("");
      notify("Category created", "success");
    } catch (err) {
      notify(err?.response?.data?.message || "Failed to create category", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (id, changes) => {
    try {
      const res = await api.patch(`/categories/${id}`, changes);
      setItems((prev) => prev.map((c) => (c._id === id ? res.data : c)));
      notify("Category updated", "success");
    } catch (err) {
      notify(err?.response?.data?.message || "Failed to update category", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category? This cannot be undone.")) return;
    try {
      await api.delete(`/categories/${id}`);
      setItems((prev) => prev.filter((c) => c._id !== id));
      notify("Category deleted", "success");
    } catch (err) {
      notify(err?.response?.data?.message || "Failed to delete category", "error");
    }
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <h2 style={{ marginBottom: 4 }}>Categories</h2>
        <p style={{ marginTop: 0, color: "#64748b" }}>Organize posts into reusable categories.</p>
      </div>

      <ErrorBanner message={error} />
      {loading && <Spinner label="Loading categories..." />}

      <form
        onSubmit={handleCreate}
        style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 8 }}
      >
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name"
          style={{
            flex: 1,
            minWidth: 160,
            padding: 8,
            borderRadius: 999,
            border: "1px solid #cbd5e1",
            fontSize: 14
          }}
        />
        <input
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          placeholder="Description (optional)"
          style={{
            flex: 2,
            minWidth: 200,
            padding: 8,
            borderRadius: 999,
            border: "1px solid #cbd5e1",
            fontSize: 14
          }}
        />
        <button
          type="submit"
          disabled={creating}
          style={{
            padding: "8px 12px",
            borderRadius: 999,
            border: "1px solid #0f172a",
            background: "#0f172a",
            color: "white",
            fontSize: 14,
            cursor: creating ? "not-allowed" : "pointer"
          }}
        >
          {creating ? "Adding..." : "Add"}
        </button>
      </form>

      {items.length > 0 && (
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
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Slug</th>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Description</th>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}></th>
              </tr>
            </thead>
            <tbody>
              {items.map((cat) => (
                <CategoryRow
                  key={cat._id}
                  category={cat}
                  onUpdate={handleUpdate}
                  onDelete={isAdmin ? handleDelete : null}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && items.length === 0 && !error && (
        <p style={{ color: "#64748b" }}>No categories yet. Create one above to get started.</p>
      )}
    </div>
  );
}

function CategoryRow({ category, onUpdate, onDelete }) {
  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description || "");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onUpdate(category._id, { name: name.trim(), description: description.trim() || undefined });
    setDirty(false);
    setSaving(false);
  };

  return (
    <tr>
      <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setDirty(true);
          }}
          style={{ width: "100%", padding: 6, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 }}
        />
      </td>
      <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0", fontSize: 13, color: "#94a3b8" }}>
        {category.slug}
      </td>
      <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>
        <input
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setDirty(true);
          }}
          style={{ width: "100%", padding: 6, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 }}
        />
      </td>
      <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0", textAlign: "right" }}>
        {dirty && (
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              border: "1px solid #0f172a",
              background: "#0f172a",
              color: "white",
              fontSize: 12,
              cursor: saving ? "not-allowed" : "pointer",
              marginRight: 6
            }}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(category._id)}
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              border: "1px solid #fecaca",
              background: "#fee2e2",
              color: "#7f1d1d",
              fontSize: 12,
              cursor: "pointer"
            }}
          >
            Delete
          </button>
        )}
      </td>
    </tr>
  );
}

