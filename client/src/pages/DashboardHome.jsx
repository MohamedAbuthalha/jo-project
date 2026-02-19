import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../lib/api";
import { Spinner } from "../components/Spinner";

export function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchStats = async () => {
      try {
        const [posts, publicPosts] = await Promise.all([
          api.get("/posts", { params: { limit: 1 } }),
          api.get("/posts/public", { params: { limit: 1 } })
        ]);
        if (!mounted) return;
        setStats({
          totalPosts: posts.data.pagination.totalItems,
          totalPublished: publicPosts.data.pagination.totalItems
        });
      } catch (e) {
        if (mounted) setStats(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchStats();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <h1 style={{ marginBottom: 4 }}>Welcome back, {user?.name}</h1>
        <p style={{ marginTop: 0, color: "#475569" }}>Here is a quick overview of your content.</p>
      </div>

      {loading && <Spinner label="Loading stats..." />}

      {!loading && stats && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <StatCard label="Total posts" value={stats.totalPosts} />
          <StatCard label="Published posts" value={stats.totalPublished} />
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div
      style={{
        padding: 16,
        borderRadius: 16,
        background: "white",
        border: "1px solid #e2e8f0",
        minWidth: 160
      }}
    >
      <div style={{ fontSize: 13, color: "#64748b", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 600, color: "#0f172a" }}>{value}</div>
    </div>
  );
}

