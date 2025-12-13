"use client"
import React, { useEffect, useState } from "react";
import axios from "axios";
import DashboardComponent from "../../components/Dashboard";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);

  useEffect(()=>{
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "/"; return; }
    axios.get("/api/users/me", { headers: { Authorization: `Bearer ${token}` }}).then(r=>setUser(r.data)).catch(()=>window.location.href="/");
  },[]);

  if (!user) return <div className="p-4">Loading...</div>;
  return <DashboardComponent user={user} />;
}