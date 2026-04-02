"use client";

import { useEffect, useState } from "react";

import { StatCard } from "@/components/ui/stat-card";
import { fetchAdminAnalytics, fetchAdminUsers } from "@/lib/api";
import { getStoredUser, getToken } from "@/lib/auth";
import type { AdminAnalytics, User } from "@/lib/types";


export default function AdminPage() {
  const user = getStoredUser();
  const [users, setUsers] = useState<User[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token || user?.role !== "admin") {
      return;
    }
    fetchAdminUsers(token).then(setUsers).catch(() => undefined);
    fetchAdminAnalytics(token).then(setAnalytics).catch(() => undefined);
  }, [user?.role]);

  if (user?.role !== "admin") {
    return <div className="panel p-6 text-slate-500">Admin access is required to view this page.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Users" value={String(analytics?.total_users ?? "--")} hint="Registered accounts" />
        <StatCard label="Resumes" value={String(analytics?.total_resumes ?? "--")} hint="Uploaded documents" />
        <StatCard label="Analyses" value={String(analytics?.total_analyses ?? "--")} hint="Completed AI runs" />
        <StatCard label="Avg score" value={String(analytics?.average_resume_score ?? "--")} hint="Across all analyses" />
      </div>
      <div className="panel p-6">
        <h1 className="text-2xl font-semibold">Users</h1>
        <div className="mt-4 space-y-3">
          {users.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
              <div>
                <p className="font-medium">{item.full_name}</p>
                <p className="text-sm text-slate-500">{item.email}</p>
              </div>
              <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-tide">{item.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

