import React from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ROLES } from "../lib/roles";
import { ThemeToggle } from "../components/ThemeToggle";

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  const isAdmin = user?.role === ROLES.ADMIN;
  const isEditor = user?.role === ROLES.EDITOR;

  return (
    <div
      className="app-page"
      style={{ display: "grid", gridTemplateColumns: "220px 1fr", minHeight: "100vh", background: "var(--bg)" }}
    >
      <aside
        style={{
          padding: 18,
          borderRight: "1px solid #e2e8f0",
          background: "#0f172a",
          color: "#e2e8f0",
          display: "flex",
          flexDirection: "column",
          gap: 18
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Link to="/dashboard" style={{ color: "white", textDecoration: "none", fontWeight: 600, fontSize: 18 }}>
            MERN CMS
          </Link>
          <div style={{ fontSize: 13, color: "#cbd5f5", marginTop: 4 }}>{user?.role?.toUpperCase()}</div>
          <ThemeToggle />
        </div>

        <nav style={{ display: "grid", gap: 8, fontSize: 14 }}>
          <NavLink
            to="/dashboard"
            style={({ isActive }) => ({
              padding: "8px 10px",
              borderRadius: 8,
              textDecoration: "none",
              color: isActive ? "#0f172a" : "#e2e8f0",
              background: isActive ? "#e2e8f0" : "transparent"
            })}
          >
            Overview
          </NavLink>
          {(isAdmin || isEditor) && (
            <>
              <NavLink
                to="/dashboard/posts"
                style={({ isActive }) => ({
                  padding: "8px 10px",
                  borderRadius: 8,
                  textDecoration: "none",
                  color: isActive ? "#0f172a" : "#e2e8f0",
                  background: isActive ? "#e2e8f0" : "transparent"
                })}
              >
                Posts
              </NavLink>
              <NavLink
                to="/dashboard/categories"
                style={({ isActive }) => ({
                  padding: "8px 10px",
                  borderRadius: 8,
                  textDecoration: "none",
                  color: isActive ? "#0f172a" : "#e2e8f0",
                  background: isActive ? "#e2e8f0" : "transparent"
                })}
              >
                Categories
              </NavLink>
            </>
          )}
          {isAdmin && (
            <>
              <NavLink
                to="/dashboard/users"
                style={({ isActive }) => ({
                  padding: "8px 10px",
                  borderRadius: 8,
                  textDecoration: "none",
                  color: isActive ? "#0f172a" : "#e2e8f0",
                  background: isActive ? "#e2e8f0" : "transparent"
                })}
              >
                Users
              </NavLink>
              <NavLink
                to="/dashboard/activity"
                style={({ isActive }) => ({
                  padding: "8px 10px",
                  borderRadius: 8,
                  textDecoration: "none",
                  color: isActive ? "#0f172a" : "#e2e8f0",
                  background: isActive ? "#e2e8f0" : "transparent"
                })}
              >
                Activity
              </NavLink>
            </>
          )}
          <NavLink
            to="/"
            style={({ isActive }) => ({
              padding: "8px 10px",
              borderRadius: 8,
              textDecoration: "none",
              color: isActive ? "#0f172a" : "#e2e8f0",
              background: isActive ? "#e2e8f0" : "transparent"
            })}
          >
            Public site
          </NavLink>
        </nav>

        <button
          type="button"
          onClick={onLogout}
          style={{
            marginTop: "auto",
            padding: "8px 10px",
            borderRadius: 999,
            border: "1px solid #e2e8f0",
            background: "transparent",
            color: "#e2e8f0",
            fontSize: 13,
            cursor: "pointer"
          }}
        >
          Sign out
        </button>
      </aside>

      <main style={{ padding: 20 }}>
        <Outlet />
      </main>
    </div>
  );
}

