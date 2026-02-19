import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ErrorBanner } from "../components/ErrorBanner";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6)
});

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerUser, loading, error } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    const res = await registerUser(data);
    if (res.ok) navigate("/dashboard");
  };

  return (
    <div style={{ maxWidth: 440, margin: "64px auto", padding: 16 }}>
      <h1 style={{ marginBottom: 6 }}>Create account</h1>
      <p style={{ marginTop: 0, color: "#475569" }}>The first registered user becomes an admin.</p>

      <div style={{ display: "grid", gap: 12 }}>
        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: "grid", gap: 12 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span>Name</span>
            <input
              {...register("name")}
              placeholder="Your name"
              autoComplete="name"
              style={{ padding: 10, borderRadius: 10, border: "1px solid #cbd5e1" }}
            />
            {errors.name?.message && <small style={{ color: "#b91c1c" }}>{errors.name.message}</small>}
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Email</span>
            <input
              {...register("email")}
              placeholder="you@domain.com"
              autoComplete="email"
              style={{ padding: 10, borderRadius: 10, border: "1px solid #cbd5e1" }}
            />
            {errors.email?.message && <small style={{ color: "#b91c1c" }}>{errors.email.message}</small>}
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Password</span>
            <input
              {...register("password")}
              type="password"
              autoComplete="new-password"
              style={{ padding: 10, borderRadius: 10, border: "1px solid #cbd5e1" }}
            />
            {errors.password?.message && <small style={{ color: "#b91c1c" }}>{errors.password.message}</small>}
          </label>

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #0f172a",
              background: loading ? "#94a3b8" : "#0f172a",
              color: "white",
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p style={{ color: "#475569" }}>
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

