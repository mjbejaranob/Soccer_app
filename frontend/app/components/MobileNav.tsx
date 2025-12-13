// frontend/app/components/MobileNav.tsx
"use client"

import React, { useState } from "react";
import Link from "next/link";

type UserRole = "admin" | "club_dt" | "coach" | "parent" | "player" | string;

type Props = {
  username?: string;
  role?: UserRole;
  onLogout?: () => void;
};

export default function MobileNav({ username, role, onLogout }: Props) {
  const [open, setOpen] = useState(false);

  const commonLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/players", label: "Players" },
    { href: "/assessments", label: "Assessments" },
  ];

  const adminLinks = [
    { href: "/admin/clubs", label: "Clubs" },
    { href: "/admin/users", label: "Users" },
    { href: "/admin/config", label: "Settings" },
  ];

  const coachLinks = [
    { href: "/coach/players", label: "My Players" },
    { href: "/coach/assess", label: "Assess Player" },
  ];

  const parentLinks = [
    { href: "/parent/children", label: "My Children" },
  ];

  const playerLinks = [
    { href: "/player/profile", label: "My Profile" },
    { href: "/player/assessments", label: "My Assessments" },
  ];

  const renderRoleLinks = () => {
    if (!role) return null;
    if (role === "admin") return adminLinks.map(l => <NavItem key={l.href} href={l.href} label={l.label} onClick={() => setOpen(false)} />);
    if (role === "coach") return coachLinks.map(l => <NavItem key={l.href} href={l.href} label={l.label} onClick={() => setOpen(false)} />);
    if (role === "parent") return parentLinks.map(l => <NavItem key={l.href} href={l.href} label={l.label} onClick={() => setOpen(false)} />);
    if (role === "player") return playerLinks.map(l => <NavItem key={l.href} href={l.href} label={l.label} onClick={() => setOpen(false)} />);
    return null;
  };

  return (
    <nav className="bg-white border-b fixed bottom-0 left-0 right-0 z-40 md:hidden">
      <div className="max-w-3xl mx-auto px-3">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <button
              aria-label="Toggle menu"
              onClick={() => setOpen(!open)}
              className="p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {open ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            <div className="flex items-center gap-2">
              <img src="/logo-placeholder.png" alt="logo" className="w-8 h-8 rounded" />
              <div className="text-sm">
                <div className="font-semibold text-gray-800">{username || "Guest"}</div>
                <div className="text-xs text-gray-500">{role || "visitor"}</div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (onLogout) onLogout();
                else {
                  localStorage.removeItem("token");
                  window.location.href = "/";
                }
              }}
              className="py-1 px-3 bg-red-600 text-white rounded-md text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Slide-up menu */}
      <div
        className={`transform transition-transform duration-200 ease-in-out origin-bottom ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="bg-white border-t shadow-inner">
          <div className="px-3 py-4 space-y-2">
            {commonLinks.map(l => (
              <NavItem key={l.href} href={l.href} label={l.label} onClick={() => setOpen(false)} />
            ))}

            {renderRoleLinks()}

            <div className="pt-2 border-t">
              <NavItem href="/reports" label="Reports" onClick={() => setOpen(false)} />
              <NavItem href="/csv-import" label="CSV Import" onClick={() => setOpen(false)} />
              <NavItem href="/settings" label="Settings" onClick={() => setOpen(false)} />
            </div>

            <div className="pt-3">
              <div className="text-xs text-gray-500 px-2">Quick actions</div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setOpen(false);
                    window.location.href = "/assessments/new";
                  }}
                  className="py-2 px-3 bg-blue-600 text-white rounded-md text-sm"
                >
                  New Assessment
                </button>
                <button
                  onClick={() => {
                    setOpen(false);
                    window.location.href = "/players/new";
                  }}
                  className="py-2 px-3 bg-gray-100 text-gray-800 rounded-md text-sm"
                >
                  Add Player
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavItem({ href, label, onClick }: { href: string; label: string; onClick?: () => void }) {
  return (
    <Link href={href}>
      <a
        onClick={onClick}
        className="block w-full text-left px-3 py-2 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-800">{label}</span>
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </a>
    </Link>
  );
}