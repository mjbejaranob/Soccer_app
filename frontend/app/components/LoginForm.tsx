"use client"

import React, { useState } from "react";
import axios from "axios";

type Props = {
  onSuccess?: (payload: { token: string; forcePasswordReset: boolean }) => void;
};

export default function LoginForm({ onSuccess }: Props) {
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await axios.post("/api/auth/token", {
        username_or_email: usernameOrEmail,
        password,
      });
      const token = res.data.access_token;
      const force = !!res.data.force_password_reset;
      localStorage.setItem("token", token);
      if (onSuccess) onSuccess({ token, forcePasswordReset: force });
      if (force) {
        window.location.href = "/change-password";
      } else {
        window.location.href = "/dashboard";
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(detail || "Login failed. Check credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="w-full max-w-md mx-auto bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4 text-center">Sign in</h2>

      {error && <div className="mb-3 text-sm text-red-600">{error}</div>}

      <label className="block text-sm font-medium text-gray-700">Username or Email</label>
      <input
        value={usernameOrEmail}
        onChange={(e) => setUsernameOrEmail(e.target.value)}
        className="mt-1 mb-3 w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="username or email"
        autoComplete="username"
        required
      />

      <label className="block text-sm font-medium text-gray-700">Password</label>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-1 mb-4 w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="••••••••"
        autoComplete="current-password"
        required
      />

      <button
        type="submit"
        className={`w-full py-3 rounded-lg text-white ${loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"}`}
        disabled={loading}
      >
        {loading ? "Signing in…" : "Sign in"}
      </button>

      <div className="mt-4 text-center text-sm text-gray-600">
        <span>Need help? Contact your club admin to reset passwords.</span>
      </div>
    </form>
  );
}