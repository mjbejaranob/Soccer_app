// frontend/app/page.tsx
"use client"

import React from "react";
import LoginForm from "./components/LoginForm";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-white p-6">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Left: marketing / info */}
        <div className="hidden md:block">
          <div className="mb-6">
            <img src="/logo-placeholder.png" alt="Soccer Assess" className="w-20 h-20 rounded mb-4" />
            <h1 className="text-3xl font-extrabold leading-tight">Soccer Assess</h1>
            <p className="mt-3 text-gray-600">
              Mobile-first youth soccer assessment platform for multi-club programs. Quick assessments,
              CSV imports, and simple role-based access for coaches, parents and admins.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-white rounded-lg shadow">
              <h3 className="font-semibold">Quick start</h3>
              <ol className="mt-2 text-sm text-gray-600 list-decimal list-inside space-y-1">
                <li>Sign in with your club account or use the admin bootstrap.</li>
                <li>Import players & parents via CSV (CSV Import).</li>
                <li>Start assessments from the dashboard.</li>
              </ol>
            </div>

            <div className="p-4 bg-white rounded-lg shadow">
              <h3 className="font-semibold">Resources</h3>
              <ul className="mt-2 text-sm text-gray-600 space-y-1">
                <li>
                  <Link href="/csv-import"><a className="text-blue-600 hover:underline">CSV Import</a></Link>
                </li>
                <li>
                  <a className="text-blue-600 hover:underline" href="/csv_templates/clubs.csv" target="_blank" rel="noreferrer">Sample CSVs</a>
                </li>
                <li>
                  <Link href="/change-password"><a className="text-blue-600 hover:underline">Change Password</a></Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right: login form */}
        <div className="flex items-center justify-center">
          <LoginForm />
        </div>

        {/* Mobile: brief footer under form */}
        <div className="md:hidden text-center text-sm text-gray-600">
          <div className="mb-2 font-medium">Soccer Assess</div>
          <div>Mobile-first youth assessment · CSV import · Role-based access</div>
          <div className="mt-3">
            <Link href="/change-password"><a className="text-blue-600 hover:underline">Change password</a></Link>
            {" · "}
            <Link href="/csv-import"><a className="text-blue-600 hover:underline">CSV Import</a></Link>
          </div>
        </div>
      </div>
    </div>
  );
}