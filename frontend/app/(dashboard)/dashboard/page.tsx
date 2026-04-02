"use client";

import { useEffect, useState } from "react";

import { ScoreChart } from "@/components/charts/score-chart";
import { SkillMatchChart } from "@/components/charts/skill-match-chart";
import { StatCard } from "@/components/ui/stat-card";
import { fetchHistory, fetchResumes } from "@/lib/api";
import { getToken } from "@/lib/auth";
import type { Analysis, Resume } from "@/lib/types";


export default function DashboardPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [history, setHistory] = useState<Analysis[]>([]);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      return;
    }
    fetchResumes(token).then(setResumes).catch(() => undefined);
    fetchHistory(token).then(setHistory).catch(() => undefined);
  }, []);

  const latest = history[0];

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Uploaded resumes" value={String(resumes.length)} hint="Track multiple versions over time" />
        <StatCard label="Analyses run" value={String(history.length)} hint="Each run is saved to history" />
        <StatCard label="Latest match" value={latest ? `${latest.match_percentage}%` : "--"} hint="Resume to JD alignment" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="panel p-6">
          <h2 className="text-xl font-semibold">Score overview</h2>
          {latest ? <ScoreChart score={latest.resume_score} /> : <p className="mt-6 text-slate-500">Run an analysis to see your score.</p>}
        </div>
        <div className="panel p-6">
          <h2 className="text-xl font-semibold">Skill coverage</h2>
          {latest ? (
            <SkillMatchChart matched={latest.keyword_hits.length} missing={latest.missing_skills.length} />
          ) : (
            <p className="mt-6 text-slate-500">Skill matching will appear here after analysis.</p>
          )}
        </div>
      </div>
      <div className="panel p-6">
        <h2 className="text-xl font-semibold">Recent results</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {history.slice(0, 4).map((item) => (
            <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="font-semibold">Analysis #{item.id}</p>
                <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-tide">
                  {item.match_percentage}%
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-500">{item.improvements[0]}</p>
            </div>
          ))}
          {history.length === 0 ? <p className="text-slate-500">No analyses yet. Upload a resume to get started.</p> : null}
        </div>
      </div>
    </>
  );
}

