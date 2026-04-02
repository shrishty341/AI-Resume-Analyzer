"use client";

import { useEffect, useState } from "react";

import { fetchHistory } from "@/lib/api";
import { getToken } from "@/lib/auth";
import type { Analysis } from "@/lib/types";


export default function HistoryPage() {
  const [history, setHistory] = useState<Analysis[]>([]);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      return;
    }
    fetchHistory(token).then(setHistory).catch(() => undefined);
  }, []);

  return (
    <div className="panel p-6">
      <h1 className="text-2xl font-semibold">Analysis history</h1>
      <div className="mt-6 space-y-4">
        {history.map((item) => (
          <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Analysis #{item.id}</p>
              <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-tide">
                Score {item.resume_score}
              </span>
            </div>
            <p className="mt-3 text-sm text-slate-600">Match percentage: {item.match_percentage}%</p>
            <p className="mt-2 text-sm text-slate-600">Top recommendation: {item.improvements[0]}</p>
          </div>
        ))}
        {history.length === 0 ? <p className="text-slate-500">No saved analyses yet.</p> : null}
      </div>
    </div>
  );
}

