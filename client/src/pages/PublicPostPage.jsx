import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";

export function PublicPostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/posts/public/${id}`);
        if (!mounted) return;
        setPost(res.data);
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || "Failed to load post");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [id]);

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

      <ErrorBanner message={error} />
      {loading && <Spinner label="Loading post..." />}

      {!loading && post && (
        <article>
          <h1 style={{ marginBottom: 8 }}>{post.title}</h1>
          <div style={{ marginBottom: 16, fontSize: 14, color: "#94a3b8" }}>
            By {post.author?.name} · {new Date(post.publishedAt || post.updatedAt).toLocaleDateString()}
          </div>
          <div
            style={{
              padding: 16,
              borderRadius: 16,
              background: "white",
              border: "1px solid #e2e8f0"
            }}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </article>
      )}
    </div>
  );
}

