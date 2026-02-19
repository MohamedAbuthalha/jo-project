import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../lib/api";
import { ROLES } from "../lib/roles";
import { Skeleton } from "../components/Skeleton";
import { Spinner } from "../components/Spinner";

export function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchStats = async () => {
      try {
        const requests = [
          api.get("/posts", { params: { limit: 1 } }),
          api.get("/posts/public", { params: { limit: 1 } }),
          api.get("/posts", { params: { status: "draft", limit: 1 } })
        ];

        if (user?.role === ROLES.ADMIN) {
          requests.push(api.get("/users", { params: { limit: 1 } }));
          requests.push(api.get("/activity", { params: { limit: 1 } }));
        }

        const responses = await Promise.allSettled(requests);
        if (!mounted) return;

        const [postsRes, publicRes, draftRes, usersRes, activityRes] = responses;

        const totalPosts =
          postsRes.status === "fulfilled" ? postsRes.value.data.pagination.totalItems : undefined;
        const totalPublished =
          publicRes.status === "fulfilled" ? publicRes.value.data.pagination.totalItems : undefined;
        const totalDrafts =
          draftRes.status === "fulfilled" ? draftRes.value.data.pagination.totalItems : undefined;

        const totalUsers =
          usersRes && usersRes.status === "fulfilled"
            ? usersRes.value.data.pagination.totalItems
            : undefined;
        const recentActivityCount =
          activityRes && activityRes.status === "fulfilled"
            ? activityRes.value.data.pagination.totalItems
            : undefined;

        setStats({
          totalPosts,
          totalPublished,
          totalDrafts,
          totalUsers,
          recentActivityCount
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

      {loading && (
        <>
          <Spinner label="Loading stats..." />
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <Skeleton height={80} width={180} />
            <Skeleton height={80} width={180} />
            <Skeleton height={80} width={180} />
          </div>
        </>
      )}

      {!loading && stats && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <StatCard label="Total posts" value={stats.totalPosts} />
          <StatCard label="Published posts" value={stats.totalPublished} />
          <StatCard label="Draft posts" value={stats.totalDrafts} />
          {user?.role === ROLES.ADMIN && (
            <>
              <StatCard label="Total users" value={stats.totalUsers} />
              <StatCard label="Recent activity" value={stats.recentActivityCount} />
            </>
          )}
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

