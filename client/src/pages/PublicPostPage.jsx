import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../contexts/AuthContext";

export function PublicPostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentError, setCommentError] = useState("");
  const [commentText, setCommentText] = useState("");
  const { isAuthenticated, user } = useAuth();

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

  useEffect(() => {
    let mounted = true;
    const loadComments = async () => {
      setCommentsLoading(true);
      setCommentError("");
      try {
        const res = await api.get(`/comments/post/${id}`);
        if (!mounted) return;
        setComments(res.data || []);
      } catch (e) {
        if (!mounted) return;
        setCommentError(e?.response?.data?.message || "Failed to load comments");
      } finally {
        if (mounted) setCommentsLoading(false);
      }
    };
    loadComments();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const res = await api.post("/comments", { postId: id, content: commentText.trim() });
      setComments((prev) => [...prev, res.data]);
      setCommentText("");
    } catch (err) {
      setCommentError(err?.response?.data?.message || "Failed to add comment");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      setCommentError(err?.response?.data?.message || "Failed to delete comment");
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 16 }}>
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

      <ErrorBanner message={error} />
      {loading && <Spinner label="Loading post..." />}

      {!loading && post && (
        <>
          <article>
            <h1 style={{ marginBottom: 8 }}>{post.title}</h1>
            <div style={{ marginBottom: 8, fontSize: 14, color: "#94a3b8" }}>
              By {post.author?.name} ·{" "}
              {new Date(post.publishedAt || post.updatedAt).toLocaleDateString()} ·{" "}
              {post.categories?.map((c) => c.name).join(", ") || "Uncategorized"} · {post.views} views
            </div>
            {post.excerpt && (
              <p style={{ marginTop: 0, marginBottom: 12, color: "#64748b", fontStyle: "italic" }}>
                {post.excerpt}
              </p>
            )}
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

          <section style={{ marginTop: 32 }}>
            <h2 style={{ marginBottom: 8 }}>Comments</h2>
            <ErrorBanner message={commentError} />
            {commentsLoading && <Spinner label="Loading comments..." />}

            {isAuthenticated ? (
              <form
                onSubmit={handleCommentSubmit}
                style={{ display: "grid", gap: 8, marginTop: 8, marginBottom: 16 }}
              >
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  rows={3}
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    border: "1px solid #cbd5e1",
                    resize: "vertical"
                  }}
                />
                <button
                  type="submit"
                  style={{
                    alignSelf: "flex-end",
                    padding: "6px 12px",
                    borderRadius: 999,
                    border: "1px solid var(--accent)",
                    background: "var(--accent)",
                    color: "white",
                    fontSize: 14,
                    cursor: "pointer"
                  }}
                >
                  Post comment
                </button>
              </form>
            ) : (
              <p style={{ fontSize: 13, color: "#64748b" }}>
                <Link to="/login">Sign in</Link> to join the discussion.
              </p>
            )}

            <div style={{ display: "grid", gap: 8 }}>
              {comments.map((comment) => (
                <div
                  key={comment._id}
                  style={{
                    padding: 10,
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                    background: "white"
                  }}
                >
                  <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>
                    {comment.author?.name || comment.authorName || "Anonymous"} ·{" "}
                    {new Date(comment.createdAt).toLocaleString()}
                  </div>
                  <div style={{ fontSize: 14 }}>{comment.content}</div>
                  {user && (comment.author?._id === user.id || comment.author === user.id) && (
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(comment._id)}
                      style={{
                        marginTop: 6,
                        padding: "2px 8px",
                        borderRadius: 999,
                        border: "1px solid #fecaca",
                        background: "#fee2e2",
                        color: "#7f1d1d",
                        fontSize: 11,
                        cursor: "pointer"
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
              {!commentsLoading && comments.length === 0 && (
                <p style={{ fontSize: 13, color: "#64748b" }}>No comments yet.</p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

