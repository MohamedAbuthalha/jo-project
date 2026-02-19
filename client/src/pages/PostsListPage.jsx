import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { Pagination } from "../components/Pagination";
import { EmptyState } from "../components/EmptyState";

export function PostsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const page = Number(searchParams.get("page") || 1);
  const q = searchParams.get("q") || "";
  const status = searchParams.get("status") || "";

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/posts", {
          params: { page, q: q || undefined, status: status || undefined }
        });
        if (!mounted) return;
        setData({ items: res.data.data, pagination: res.data.pagination });
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || "Failed to load posts");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchData();
    return () => {
      mounted = false;
    };
  }, [page, q, status]);

  const onFilterChange = (evt) => {
    const form = evt.currentTarget.form;
    const nextQ = form.q.value;
    const nextStatus = form.status.value;
    const params = {};
    if (nextQ) params.q = nextQ;
    if (nextStatus) params.status = nextStatus;
    params.page = 1;
    setSearchParams(params);
  };

  const onPageChange = (nextPage) => {
    const params = Object.fromEntries(searchParams.entries());
    params.page = String(nextPage);
    setSearchParams(params);
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>Posts</h2>
          <p style={{ marginTop: 0, color: "#64748b" }}>Create, edit, publish and manage your content.</p>
        </div>
        <Link
          to="/dashboard/posts/new"
          style={{
            padding: "8px 12px",
            borderRadius: 999,
            border: "1px solid #0f172a",
            textDecoration: "none",
            background: "#0f172a",
            color: "white",
            fontSize: 14
          }}
        >
          New post
        </Link>
      </div>

      <form
        style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}
        onSubmit={(e) => e.preventDefault()}
      >
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by title or content"
          style={{
            flex: 1,
            minWidth: 220,
            padding: 8,
            borderRadius: 999,
            border: "1px solid #cbd5e1"
          }}
          onChange={onFilterChange}
        />
        <select
          name="status"
          defaultValue={status}
          style={{ padding: 8, borderRadius: 999, border: "1px solid #cbd5e1" }}
          onChange={onFilterChange}
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
      </form>

      <ErrorBanner message={error} />
      {loading && <Spinner label="Loading posts..." />}

      {!loading && data.items.length === 0 && !error && (
        <EmptyState
          title="No posts found"
          description="Try adjusting your search or create a new post."
          action={
            <Link
              to="/dashboard/posts/new"
              style={{
                display: "inline-block",
                marginTop: 8,
                padding: "6px 12px",
                borderRadius: 999,
                border: "1px solid #0f172a",
                background: "#0f172a",
                color: "white",
                fontSize: 14,
                textDecoration: "none"
              }}
            >
              New post
            </Link>
          }
        />
      )}

      {!loading && data.items.length > 0 && (
        <div
          style={{
            borderRadius: 16,
            border: "1px solid #e2e8f0",
            overflow: "hidden",
            background: "white"
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead style={{ background: "#f8fafc", textAlign: "left" }}>
              <tr>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Title</th>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Status</th>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Author</th>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>Updated</th>
                <th style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}></th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((post) => (
                <tr key={post._id}>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>{post.title}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 999,
                        fontSize: 12,
                        background: post.status === "published" ? "#ecfdf5" : "#eff6ff",
                        color: post.status === "published" ? "#166534" : "#1d4ed8"
                      }}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>{post.author?.name}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0" }}>
                    {new Date(post.updatedAt).toLocaleString()}
                  </td>
                  <td style={{ padding: 10, borderBottom: "1px solid #e2e8f0", textAlign: "right" }}>
                    <Link
                      to={`/dashboard/posts/${post._id}/edit`}
                      style={{
                        padding: "4px 8px",
                        borderRadius: 999,
                        border: "1px solid #cbd5e1",
                        textDecoration: "none",
                        fontSize: 13,
                        color: "#0f172a"
                      }}
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data.pagination && (
        <Pagination
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}

