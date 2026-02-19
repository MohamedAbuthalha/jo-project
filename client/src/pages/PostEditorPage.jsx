import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { useNotification } from "../contexts/NotificationContext";

const schema = z.object({
  title: z.string().min(2),
  status: z.enum(["draft", "published"]),
  excerpt: z.string().optional()
});

export function PostEditorPage() {
  const { id } = useParams();
  const isEdit = Boolean(id && id !== "new");
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");
  const [previewMode, setPreviewMode] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { status: "draft" }
  });

  useEffect(() => {
    if (!isEdit) return;
    let mounted = true;
    const load = async () => {
      try {
        const res = await api.get(`/posts/${id}`);
        if (!mounted) return;
        setValue("title", res.data.title);
        setValue("status", res.data.status);
        setValue("excerpt", res.data.excerpt || "");
        setContent(res.data.content || "");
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
  }, [id, isEdit, setValue]);

  const onSubmit = async (data) => {
    if (!content || content === "<p><br></p>") {
      setError("Content is required");
      return;
    }
    setError("");
    try {
      const payload = { ...data, content };
      if (isEdit) {
        await api.patch(`/posts/${id}`, payload);
        notify("Post updated", "success");
      } else {
        await api.post("/posts", payload);
        notify("Post created", "success");
      }
      navigate("/dashboard/posts");
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to save post");
      notify("Failed to save post", "error");
    }
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>{isEdit ? "Edit post" : "New post"}</h2>
          <p style={{ marginTop: 0, color: "#64748b" }}>Write, preview and publish your content.</p>
        </div>
        <button
          type="button"
          onClick={() => setPreviewMode((p) => !p)}
          style={{
            padding: "6px 10px",
            borderRadius: 999,
            border: "1px solid #0f172a",
            background: "white",
            fontSize: 13,
            cursor: "pointer"
          }}
        >
          {previewMode ? "Edit mode" : "Preview"}
        </button>
      </div>

      {loading && <Spinner label="Loading post..." />}
      <ErrorBanner message={error} />

      {!loading && (
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: "grid", gap: 14 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span>Title</span>
            <input
              {...register("title")}
              placeholder="Post title"
              style={{ padding: 10, borderRadius: 10, border: "1px solid #cbd5e1" }}
            />
            {errors.title?.message && <small style={{ color: "#b91c1c" }}>{errors.title.message}</small>}
          </label>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <label style={{ display: "grid", gap: 6, flex: 1 }}>
              <span>Status</span>
              <select
                {...register("status")}
                style={{ padding: 10, borderRadius: 10, border: "1px solid #cbd5e1", maxWidth: 220 }}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 6, flex: 2, minWidth: 220 }}>
              <span>Excerpt (optional)</span>
              <textarea
                {...register("excerpt")}
                rows={2}
                placeholder="Short summary for listings"
                style={{ padding: 10, borderRadius: 10, border: "1px solid #cbd5e1", resize: "vertical" }}
              />
            </label>
          </div>

          <div style={{ display: "grid", gap: 6 }}>
            <span>Content</span>
            {!previewMode && (
              <ReactQuill
                value={content}
                onChange={setContent}
                theme="snow"
                style={{
                  background: "white",
                  borderRadius: 10,
                  border: "1px solid #cbd5e1"
                }}
              />
            )}
            {previewMode && (
              <div
                style={{
                  minHeight: 160,
                  padding: 12,
                  borderRadius: 10,
                  border: "1px solid #cbd5e1",
                  background: "white"
                }}
                dangerouslySetInnerHTML={{ __html: content || "<p><em>Nothing to preview yet.</em></p>" }}
              />
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button
              type="button"
              onClick={() => navigate("/dashboard/posts")}
              style={{
                padding: "8px 10px",
                borderRadius: 999,
                border: "1px solid #cbd5e1",
                background: "white",
                fontSize: 14,
                cursor: "pointer"
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: "8px 14px",
                borderRadius: 999,
                border: "1px solid #0f172a",
                background: "#0f172a",
                color: "white",
                fontSize: 14,
                cursor: "pointer"
              }}
            >
              Save
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

