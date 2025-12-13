// frontend/app/change-password/page.tsx
"use client"

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [forceReset, setForceReset] = useState<boolean | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/");
      return;
    }
    // Optionally detect if this user was forced to reset by calling /api/users/me or relying on login response.
    // Try to fetch /api/users/me to check user state (non-blocking).
    axios
      .get("/api/users/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        // If backend returns user, we could check a flag if exposed; scaffold does not expose force flag here.
        // Keep forceReset null if unknown.
        setForceReset(null);
      })
      .catch(() => {
        // ignore; user will still be able to change password
      });
  }, [router]);

  const validate = () => {
    setError(null);
    if (!newPassword) {
      setError("New password is required.");
      return false;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return false;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return false;
    }
    return true;
  };

  const submit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Not authenticated. Please log in again.");
        setLoading(false);
        router.push("/");
        return;
      }

      // If the user was forced to reset, backend allows change without old_password.
      // We still send old_password when provided.
      const payload: any = { new_password: newPassword };
      if (oldPassword) payload.old_password = oldPassword;

      await axios.post("/api/auth/change-password", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMessage("Password changed successfully. Redirecting to dashboard...");
      setTimeout(() => {
        router.push("/dashboard");
      }, 900);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(detail || "Failed to change password. Ensure your old password is correct.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <form onSubmit={submit} className="w-full max-w-md bg-white p-6 rounded-lg shadow">
        <h1 className="text-xl font-semibold mb-4">Change Password</h1>

        {message && <div className="mb-3 text-sm text-green-700 bg-green-50 p-2 rounded">{message}</div>}
        {error && <div className="mb-3 text-sm text-red-700 bg-red-50 p-2 rounded">{error}</div>}

        <p className="text-sm text-gray-600 mb-4">
          If you were asked to reset your password, leave the old password blank and enter a new password.
        </p>

        <label className="block text-sm font-medium text-gray-700">Old password</label>
        <input
          type="password"
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
          className="mt-1 mb-3 w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Current password (leave blank if forced reset)"
          autoComplete="current-password"
        />

        <label className="block text-sm font-medium text-gray-700">New password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="mt-1 mb-3 w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          required
        />

        <label className="block text-sm font-medium text-gray-700">Confirm new password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="mt-1 mb-4 w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Repeat new password"
          autoComplete="new-password"
          required
        />

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className={`flex-1 py-3 rounded text-white text-sm font-medium ${loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"}`}
          >
            {loading ? "Saving…" : "Save new password"}
          </button>

          <button
            type="button"
            onClick={() => {
              setOldPassword("");
              setNewPassword("");
              setConfirmPassword("");
              setError(null);
              setMessage(null);
            }}
            className="py-3 px-4 rounded bg-gray-100 text-gray-800 text-sm font-medium"
          >
            Reset
          </button>
        </div>

        <div className="mt-4 text-xs text-gray-500">
          Passwords are managed manually by club admins. If you cannot change your password, contact your club admin.
        </div>
      </form>
    </div>
  );
}