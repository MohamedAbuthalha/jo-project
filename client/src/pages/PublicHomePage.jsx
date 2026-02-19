import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";

export function PublicHomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/posts/public", { params: { limit: 10 } });
        if (!mounted) return;
        setPosts(res.data.data);
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || "Failed to load posts");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 16 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <Link to="/" style={{ textDecoration: "none", color: "#0f172a", fontWeight: 600, fontSize: 20 }}>
          MERN CMS
        </Link>
        <Link
          to="/login"
          style={{
            padding: "6px 12px",
            borderRadius: 999,
            border: "1px solid #0f172a",
            textDecoration: "none",
            fontSize: 14,
            color: "#0f172a"
          }}
        >
          Dashboard
        </Link>
      </header>

      <h1 style={{ marginBottom: 8 }}>Latest posts</h1>
      <p style={{ marginTop: 0, color: "#64748b" }}>A simple content site powered by your CMS.</p>

      <ErrorBanner message={error} />
      {loading && <Spinner label="Loading posts..." />}

      <div style={{ display: "grid", gap: 16, marginTop: 16 }}>
        {posts.map((post) => (
          <article
            key={post._id}
            style={{
              padding: 16,
              borderRadius: 16,
              border: "1px solid #e2e8f0",
              background: "white"
            }}
          >
            <h2 style={{ margin: "0 0 4px" }}>
              <Link to={`/post/${post._id}`} style={{ textDecoration: "none", color: "#0f172a" }}>
                {post.title}
              </Link>
            </h2>
            <p style={{ margin: 0, color: "#64748b", fontSize: 14 }}>
              {post.excerpt || "No excerpt provided."}
            </p>
            <div style={{ marginTop: 8, fontSize: 12, color: "#94a3b8" }}>
              By {post.author?.name} · {new Date(post.publishedAt || post.updatedAt).toLocaleDateString()}
            </div>
          </article>
        ))}

        {!loading && posts.length === 0 && !error && (
          <div
            style={{
              padding: 20,
              borderRadius: 16,
              border: "1px dashed #cbd5e1",
              background: "white",
              color: "#64748b"
            }}
          >
            No published posts yet.
          </div>
        )}
      </div>
    </div>
  );
}

