// frontend/app/components/Dashboard.tsx
"use client"

import React, { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import RadarChart from "./RadarChart";
import LineChart from "./LineChart";
import MobileNav from "./MobileNav";

type User = {
  id: number;
  username: string;
  email: string;
  role: string;
  club_id?: number | null;
  is_active?: boolean;
};

type PlayerSummary = {
  id: number;
  first_name: string;
  last_name: string;
  last_assessment_date?: string | null;
  club_id?: number;
};

export default function Dashboard({ user: initialUser }: { user: User }) {
  const [user, setUser] = useState<User | null>(initialUser || null);
  const [players, setPlayers] = useState<PlayerSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState<any>(null);

  useEffect(() => {
    // If initialUser not provided, try to fetch
    if (!user) {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/";
        return;
      }
      axios.get("/api/users/me", { headers: { Authorization: `Bearer ${token}` } })
        .then(r => setUser(r.data))
        .catch(() => window.location.href = "/");
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const token = localStorage.getItem("token");
    // fetch global config (optional)
    axios.get("/api/admin/config", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setConfig(r.data))
      .catch(() => setConfig(null));

    // role-based data
    if (user.role === "coach") {
      // fetch players for coach's club (simple endpoint not implemented fully in scaffold)
      axios.get(`/api/players?club_id=${user.club_id || ""}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => setPlayers(r.data || []))
        .catch(() => setPlayers([]))
        .finally(() => setLoading(false));
    } else if (user.role === "parent") {
      // fetch children via parents_players join (scaffold may not have endpoint; try players for parent)
      axios.get(`/api/parents/${user.id}/children`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => setPlayers(r.data || []))
        .catch(() => setPlayers([]))
        .finally(() => setLoading(false));
    } else if (user.role === "admin" || user.role === "club_dt") {
      // show club overview: fetch recent players for club
      axios.get(`/api/players?club_id=${user.club_id || ""}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => setPlayers(r.data || []))
        .catch(() => setPlayers([]))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const formatDate = (d?: string | null) => {
    if (!d) return "—";
    try {
      const dt = new Date(d);
      return dt.toLocaleDateString();
    } catch {
      return d;
    }
  };

  const daysSince = (d?: string | null) => {
    if (!d) return Infinity;
    const dt = new Date(d);
    const diff = Date.now() - dt.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  };

  const warningClass = (days: number) => {
    const yellow = config?.warning_days_yellow ? Number(config.warning_days_yellow) : 30;
    const red = config?.warning_days_red ? Number(config.warning_days_red) : 60;
    if (days === Infinity) return "bg-gray-100 text-gray-600";
    if (days > red) return "bg-red-100 text-red-800";
    if (days > yellow) return "bg-yellow-100 text-yellow-800";
    return "bg-green-50 text-green-800";
  };

  // Placeholder chart data for a selected player
  const sampleFirst = [2, 2, 3, 2, 2, 2, 3, 2, 2, 2, 2];
  const sampleLatest = [3, 3, 4, 3, 3, 3, 4, 3, 3, 3, 3];
  const lineLabels = ["2024-03","2024-06","2024-09","2025-03","2025-06"];
  const lineDatasets = [
    { label: "Ball Control", data: [2,3,3,4,4], borderColor: "rgba(54,162,235,1)", backgroundColor: "rgba(54,162,235,0.2)", fill: false },
    { label: "Decision Making", data: [2,2,3,3,4], borderColor: "rgba(255,99,132,1)", backgroundColor: "rgba(255,99,132,0.2)", fill: false },
  ];

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 bg-white border-b z-20">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo-placeholder.png" alt="logo" className="w-10 h-10 rounded" />
            <div>
              <div className="text-lg font-semibold">{user?.username || "User"}</div>
              <div className="text-xs text-gray-500">{user?.role || ""}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={logout} className="hidden md:inline-block py-2 px-3 bg-red-600 text-white rounded">Logout</button>
            <button onClick={() => window.location.href = "/settings"} className="py-2 px-3 bg-gray-100 text-gray-800 rounded">Settings</button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-4">
        {/* Quick actions */}
        <section className="grid grid-cols-2 gap-3 mb-4">
          <Link href="/assessments/new">
            <a className="block p-3 bg-white rounded shadow text-center">
              <div className="text-sm font-medium">New Assessment</div>
              <div className="text-xs text-gray-500">Start a new player assessment</div>
            </a>
          </Link>
          <Link href="/players/new">
            <a className="block p-3 bg-white rounded shadow text-center">
              <div className="text-sm font-medium">Add Player</div>
              <div className="text-xs text-gray-500">Register a new player</div>
            </a>
          </Link>
        </section>

        {/* Role-specific overview */}
        {user?.role === "admin" && (
          <section className="mb-6">
            <h2 className="text-lg font-semibold mb-2">Admin Overview</h2>
            <div className="grid md:grid-cols-3 gap-3">
              <Link href="/admin/clubs"><a className="p-3 bg-white rounded shadow">Manage Clubs</a></Link>
              <Link href="/admin/users"><a className="p-3 bg-white rounded shadow">Manage Users</a></Link>
              <Link href="/admin/config"><a className="p-3 bg-white rounded shadow">Global Settings</a></Link>
            </div>
          </section>
        )}

        {user?.role === "coach" && (
          <section className="mb-6">
            <h2 className="text-lg font-semibold mb-2">My Players</h2>
            {loading ? (
              <div className="p-4 bg-white rounded shadow">Loading players…</div>
            ) : (
              <div className="space-y-3">
                {players.length === 0 && <div className="p-4 bg-white rounded shadow text-sm text-gray-600">No players found for your club yet.</div>}
                {players.map(p => {
                  const days = daysSince(p.last_assessment_date);
                  return (
                    <div key={p.id} className="p-3 bg-white rounded shadow flex items-center justify-between">
                      <div>
                        <div className="font-medium">{p.first_name} {p.last_name}</div>
                        <div className="text-xs text-gray-500">Last assessment: {formatDate(p.last_assessment_date)}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`px-3 py-1 rounded text-sm ${warningClass(days)}`}>
                          {days === Infinity ? "No assessments" : `${days}d`}
                        </div>
                        <Link href={`/players/${p.id}`}>
                          <a className="py-1 px-3 bg-blue-600 text-white rounded text-sm">View</a>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {user?.role === "parent" && (
          <section className="mb-6">
            <h2 className="text-lg font-semibold mb-2">Your Children</h2>
            {loading ? (
              <div className="p-4 bg-white rounded shadow">Loading…</div>
            ) : (
              <div className="space-y-3">
                {players.length === 0 && <div className="p-4 bg-white rounded shadow text-sm text-gray-600">No children linked to your account.</div>}
                {players.map(p => (
                  <div key={p.id} className="p-3 bg-white rounded shadow flex items-center justify-between">
                    <div>
                      <div className="font-medium">{p.first_name} {p.last_name}</div>
                      <div className="text-xs text-gray-500">Last assessment: {formatDate(p.last_assessment_date)}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Link href={`/players/${p.id}`}>
                        <a className="py-1 px-3 bg-blue-600 text-white rounded text-sm">View</a>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Player progress sample charts */}
        <section className="mb-6">
          <h2 className="text-lg font-semibold mb-2">Player Progress (sample)</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <RadarChart first={sampleFirst} latest={sampleLatest} />
            <LineChart labels={lineLabels} datasets={lineDatasets} height={320} />
          </div>
        </section>

        {/* Reports & exports */}
        <section className="mb-12">
          <h2 className="text-lg font-semibold mb-2">Reports & Exports</h2>
          <div className="grid md:grid-cols-3 gap-3">
            <Link href="/reports/player">
              <a className="p-3 bg-white rounded shadow text-center">Player PDF</a>
            </Link>
            <Link href="/reports/team">
              <a className="p-3 bg-white rounded shadow text-center">Team CSV</a>
            </Link>
            <Link href="/csv-import">
              <a className="p-3 bg-white rounded shadow text-center">CSV Import</a>
            </Link>
          </div>
        </section>
      </main>

      {/* Mobile nav */}
      <MobileNav username={user?.username} role={user?.role} onLogout={logout} />
    </div>
  );
}