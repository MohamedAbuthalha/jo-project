import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { ThemeToggle } from "../components/ThemeToggle";
import { Pagination } from "../components/Pagination";
import { ParallaxHero } from "../components/ParallaxHero";

export function PublicHomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [postRes, catRes] = await Promise.all([
          api.get("/posts/public", {
            params: {
              limit: 10,
              page,
              q: search || undefined,
              category: category || undefined,
              tag: tag || undefined
            }
          }),
          api.get("/categories")
        ]);
        if (!mounted) return;
        setPosts(postRes.data.data);
        setPagination(postRes.data.pagination);
        setCategories(catRes.data || []);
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
  }, [page, search, tag, category]);

  return (
    <div className="app-page" style={{ maxWidth: 960, margin: "0 auto", padding: 16 }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
          gap: 12
        }}
      >
        <Link to="/" style={{ textDecoration: "none", color: "var(--text)", fontWeight: 600, fontSize: 20 }}>
          MERN CMS
        </Link>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <ThemeToggle />
          <Link
            to="/login"
            style={{
              padding: "6px 12px",
              borderRadius: 999,
              border: "1px solid var(--accent)",
              textDecoration: "none",
              fontSize: 14,
              color: "var(--accent)"
            }}
          >
            Dashboard
          </Link>
        </div>
      </header>

      <ParallaxHero />

      <section id="posts" style={{ marginTop: 40 }}>
        <h2 style={{ marginBottom: 8 }}>Latest posts</h2>
        <p style={{ marginTop: 0, color: "#64748b" }}>A simple content site powered by your CMS.</p>

        <form
        onSubmit={(e) => e.preventDefault()}
        style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8, marginBottom: 8 }}
      >
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search posts..."
          style={{
            flex: 2,
            minWidth: 200,
            padding: 8,
            borderRadius: 999,
            border: "1px solid #cbd5e1",
            fontSize: 14
          }}
        />
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          style={{
            flex: 1,
            minWidth: 160,
            padding: 8,
            borderRadius: 999,
            border: "1px solid #cbd5e1",
            fontSize: 14
          }}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          value={tag}
          onChange={(e) => {
            setTag(e.target.value);
            setPage(1);
          }}
          placeholder="Filter by tag"
          style={{
            flex: 1,
            minWidth: 160,
            padding: 8,
            borderRadius: 999,
            border: "1px solid #cbd5e1",
            fontSize: 14
          }}
        />
        </form>

        <ErrorBanner message={error} />
        {loading && <Spinner label="Loading posts..." />}

        <div className="post-grid">
          {posts.map((post) => (
            <article key={post._id} className="post-card">
              <h3 className="post-card-title">
                <Link to={`/post/${post._id}`}>{post.title}</Link>
              </h3>
              <p className="post-card-excerpt">{post.excerpt || "No excerpt provided."}</p>
              <div className="post-card-meta">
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

        {pagination && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(next) => setPage(next)}
          />
        )}
      </section>
    </div>
  );
}

