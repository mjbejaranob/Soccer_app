"use client"
import React, { useState } from "react";
import axios from "axios";

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");

  const submit = async (e:any) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.post("/api/auth/change-password", { old_password: oldPassword, new_password: newPassword }, { headers: { Authorization: `Bearer ${token}` }});
      setMsg("Password changed. Redirecting...");
      setTimeout(()=>window.location.href="/dashboard",800);
    } catch (err:any) {
      setMsg(err?.response?.data?.detail || "Error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-md bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold mb-4">Change Password</h2>
        <label className="block text-sm">Old Password</label>
        <input type="password" value={oldPassword} onChange={e=>setOldPassword(e.target.value)} className="w-full p-2 border rounded mb-3" />
        <label className="block text-sm">New Password</label>
        <input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} className="w-full p-2 border rounded mb-4" />
        <button className="w-full py-3 bg-green-600 text-white rounded">Save</button>
        {msg && <div className="mt-3 text-sm">{msg}</div>}
      </form>
    </div>
  );
}