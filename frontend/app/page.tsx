"use client"
import React, { useState } from "react";
import axios from "axios";

export default function Home() {
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: any) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/auth/token", { username_or_email: usernameOrEmail, password });
      localStorage.setItem("token", res.data.access_token);
      if (res.data.force_password_reset) {
        window.location.href = "/change-password";
      } else {
        window.location.href = "/dashboard";
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-md bg-white p-6 rounded shadow">
        <h1 className="text-2xl font-bold mb-4">Soccer Assess</h1>
        {error && <div className="mb-2 text-red-600">{error}</div>}
        <label className="block text-sm">Username or Email</label>
        <input value={usernameOrEmail} onChange={e=>setUsernameOrEmail(e.target.value)} className="w-full p-2 border rounded mb-3" />
        <label className="block text-sm">Password</label>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full p-2 border rounded mb-4" />
        <button className="w-full py-3 bg-blue-600 text-white rounded">Login</button>
      </form>
    </div>
  );
}