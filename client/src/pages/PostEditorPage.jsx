import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import { useNotification } from "../contexts/NotificationContext";
import { RichTextEditor } from "../components/RichTextEditor";
import { Skeleton } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";

const schema = z.object({
  title: z.string().min(2),
  status: z.enum(["draft", "published"]),
  excerpt: z.string().optional()
});

const DRAFT_KEY_PREFIX = "cms_post_draft_";

export function PostEditorPage() {
  const { id } = useParams();
  const isEdit = Boolean(id && id !== "new");
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [draftSavedAt, setDraftSavedAt] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { status: "draft" }
  });

  const draftKey = useMemo(() => `${DRAFT_KEY_PREFIX}${isEdit ? id : "new"}`, [id, isEdit]);

  // Load categories and existing post (or draft) on mount
  useEffect(() => {
    let mounted = true;
    const loadInitial = async () => {
      try {
        const [catRes] = await Promise.all([api.get("/categories")]);
        if (!mounted) return;
        setCategories(catRes.data || []);

        const draftRaw = localStorage.getItem(draftKey);
        if (draftRaw) {
          const draft = JSON.parse(draftRaw);
          setValue("title", draft.title || "");
          setValue("status", draft.status || "draft");
          setValue("excerpt", draft.excerpt || "");
          setContent(draft.content || "");
          setSelectedCategories(draft.categories || []);
          setTags(draft.tags || []);
          setDraftSavedAt(draft.savedAt || null);
        }

        if (isEdit) {
          const res = await api.get(`/posts/${id}`);
          if (!mounted) return;
          setValue("title", res.data.title);
          setValue("status", res.data.status);
          setValue("excerpt", res.data.excerpt || "");
          setContent(res.data.content || "");
          setSelectedCategories((res.data.categories || []).map((c) => c._id));
          setTags(res.data.tags || []);
        }
      } catch (e) {
        if (!mounted) return;
        setError(e?.response?.data?.message || "Failed to load post");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadInitial();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, draftKey]);

  // Draft autosave to localStorage (debounced)
  useEffect(() => {
    if (loading) return;
    const handle = setTimeout(() => {
      const snapshot = {
        title: (document.querySelector("input[name='title']") || {}).value,
        status: (document.querySelector("select[name='status']") || {}).value || "draft",
        excerpt: (document.querySelector("textarea[name='excerpt']") || {}).value || "",
        content,
        categories: selectedCategories,
        tags,
        savedAt: new Date().toISOString()
      };
      localStorage.setItem(draftKey, JSON.stringify(snapshot));
      setDraftSavedAt(snapshot.savedAt);
    }, 1200);
    return () => clearTimeout(handle);
  }, [content, selectedCategories, tags, draftKey, loading]);

  const toggleCategory = (idToToggle) => {
    setSelectedCategories((prev) =>
      prev.includes(idToToggle) ? prev.filter((id) => id !== idToToggle) : [...prev, idToToggle]
    );
  };

  const handleAddTag = (evt) => {
    evt.preventDefault();
    const input = evt.currentTarget.elements.tag;
    const value = input.value.trim();
    if (!value || tags.includes(value)) return;
    setTags((prev) => [...prev, value]);
    input.value = "";
  };

  const removeTag = (tagToRemove) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const onSubmit = async (data) => {
    if (!content || content === "<p><br></p>") {
      setError("Content is required");
      return;
    }
    setError("");
    try {
      const payload = { ...data, content, categories: selectedCategories, tags };
      if (isEdit) {
        await api.patch(`/posts/${id}`, payload);
        notify("Post updated", "success");
      } else {
        await api.post("/posts", payload);
        notify("Post created", "success");
      }
      localStorage.removeItem(draftKey);
      navigate("/dashboard/posts");
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to save post");
      notify("Failed to save post", "error");
    }
  };

  return (
    <div className="app-page" style={{ display: "grid", gap: 16 }}>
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
          {previewMode ? "Hide preview" : "Show preview"}
        </button>
      </div>

      {loading && (
        <>
          <Spinner label="Loading post..." />
          <Skeleton height={120} />
        </>
      )}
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

          <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
            <div style={{ flex: 2, minWidth: 260, display: "grid", gap: 6 }}>
              <span>Content</span>
              <RichTextEditor value={content} onChange={setContent} />
              {draftSavedAt && (
                <small style={{ color: "#64748b" }}>
                  Draft saved {new Date(draftSavedAt).toLocaleTimeString()}
                </small>
              )}
            </div>
            {!previewMode && (
              <div
                style={{
                  flex: 1,
                  minWidth: 240,
                  display: "grid",
                  gap: 8
                }}
              >
                <span>Live preview</span>
                {content ? (
                  <div
                    style={{
                      minHeight: 160,
                      padding: 12,
                      borderRadius: 10,
                      border: "1px solid #cbd5e1",
                      background: "white",
                      maxHeight: 420,
                      overflow: "auto"
                    }}
                    dangerouslySetInnerHTML={{ __html: content }}
                  />
                ) : (
                  <EmptyState title="Nothing to preview yet" description="Start typing to see a live preview." />
                )}
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <span style={{ display: "block", marginBottom: 4 }}>Categories</span>
              {categories.length === 0 && (
                <small style={{ color: "#64748b" }}>No categories yet. Create some in the dashboard.</small>
              )}
              <div style={{ display: "grid", gap: 4 }}>
                {categories.map((cat) => (
                  <label key={cat._id} style={{ fontSize: 13, display: "flex", gap: 6, alignItems: "center" }}>
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat._id)}
                      onChange={() => toggleCategory(cat._id)}
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div style={{ flex: 1, minWidth: 220 }}>
              <span style={{ display: "block", marginBottom: 4 }}>Tags</span>
              <form onSubmit={handleAddTag} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                <input
                  name="tag"
                  placeholder="Add tag and press Enter"
                  style={{ flex: 1, padding: 8, borderRadius: 999, border: "1px solid #cbd5e1", fontSize: 13 }}
                />
              </form>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => removeTag(tag)}
                    style={{
                      padding: "4px 8px",
                      borderRadius: 999,
                      border: "1px solid #cbd5e1",
                      background: "white",
                      fontSize: 12,
                      cursor: "pointer"
                    }}
                  >
                    {tag} ×
                  </button>
                ))}
                {tags.length === 0 && <small style={{ color: "#64748b" }}>No tags yet.</small>}
              </div>
            </div>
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

