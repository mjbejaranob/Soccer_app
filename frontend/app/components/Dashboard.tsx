"use client"
import React from "react";
import Link from "next/link";

export default function Dashboard({ user }: { user: any }) {
  return (
    <div className="min-h-screen p-4">
      <header className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <img src="/logo-placeholder.png" alt="club" className="w-12 h-12 rounded" />
          <div>
            <h1 className="text-xl font-bold">Welcome, {user.username}</h1>
            <div className="text-sm text-gray-600">{user.role}</div>
          </div>
        </div>
        <div>
          <button onClick={()=>{ localStorage.removeItem("token"); window.location.href="/"; }} className="py-2 px-3 bg-red-600 text-white rounded">Logout</button>
        </div>
      </header>

      <main>
        {user.role === "admin" && (
          <div className="grid gap-3">
            <Link href="/admin/clubs"><a className="p-4 bg-white rounded shadow">Manage Clubs</a></Link>
            <Link href="/admin/users"><a className="p-4 bg-white rounded shadow">Manage Users</a></Link>
          </div>
        )}
        {user.role === "coach" && (
          <div className="grid gap-3">
            <Link href="/coach/players"><a className="p-4 bg-white rounded shadow">My Players</a></Link>
          </div>
        )}
        {user.role === "parent" && (
          <div className="p-4 bg-white rounded shadow">View your child(ren)'s assessments</div>
        )}
      </main>
    </div>
  );
}