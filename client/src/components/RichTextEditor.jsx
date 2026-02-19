import React, { useMemo, useRef, useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { api } from "../lib/api";
import { useNotification } from "../contexts/NotificationContext";

export function RichTextEditor({ value, onChange }) {
  const quillRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const { notify } = useNotification();

  const handleImageUpload = async () => {
    if (uploading) return;

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const editor = quillRef.current?.getEditor();
      if (!editor) return;

      const range = editor.getSelection(true);
      setUploading(true);

      try {
        const formData = new FormData();
        formData.append("image", file);
        const res = await api.post("/uploads/image", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        const url = res.data.url;
        editor.insertEmbed(range.index, "image", url);
      } catch (e) {
        const message = e?.response?.data?.message || "Image upload failed";
        notify(message, "error");
      } finally {
        setUploading(false);
      }
    };

    input.click();
  };

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ list: "ordered" }, { list: "bullet" }],
          ["link", "image"],
          ["clean"]
        ],
        handlers: {
          image: handleImageUpload
        }
      }
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [uploading]
  );

  return (
    <div style={{ position: "relative" }}>
      <ReactQuill
        ref={quillRef}
        value={value}
        onChange={onChange}
        theme="snow"
        modules={modules}
        style={{
          background: "white",
          borderRadius: 10,
          border: "1px solid #cbd5e1"
        }}
      />
      {uploading && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(15,23,42,0.04)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            fontSize: 13,
            color: "#475569"
          }}
        >
          Uploading image...
        </div>
      )}
    </div>
  );
}

