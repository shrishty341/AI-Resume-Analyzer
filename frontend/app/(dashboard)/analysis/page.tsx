"use client";

import { useEffect, useState } from "react";

import { ScoreChart } from "@/components/charts/score-chart";
import { SkillMatchChart } from "@/components/charts/skill-match-chart";
import { analyzeResume, fetchReportPath, fetchResumes } from "@/lib/api";
import { getToken } from "@/lib/auth";
import type { Analysis, Resume } from "@/lib/types";


export default function AnalysisPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState("");
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

  useEffect(() => {
    const token = getToken();
    if (!token) {
      return;
    }
    fetchResumes(token).then(setResumes).catch(() => undefined);
  }, []);

  async function onSubmit(formData: FormData) {
    const token = getToken();
    if (!token) {
      setError("Please sign in again.");
      return;
    }
    setError("");
    try {
      const result = await analyzeResume(token, {
        resume_id: Number(formData.get("resume_id")),
        job_title: String(formData.get("job_title")),
        company: String(formData.get("company") || ""),
        job_description: String(formData.get("job_description"))
      });
      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    }
  }

  async function onDownloadReport() {
    if (!analysis) {
      return;
    }
    const token = getToken();
    if (!token) {
      setError("Please sign in again.");
      return;
    }
    try {
      const result = await fetchReportPath(token, analysis.id);
      window.open(`${apiBaseUrl}${result.download_path}`, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate report");
    }
  }

  return (
    <div className="space-y-6">
      <form action={onSubmit} className="panel space-y-4 p-6">
        <h1 className="text-2xl font-semibold">Run job match analysis</h1>
        <select className="input" name="resume_id" required defaultValue="">
          <option value="" disabled>
            Select a resume
          </option>
          {resumes.map((resume) => (
            <option key={resume.id} value={resume.id}>
              {resume.original_filename}
            </option>
          ))}
        </select>
        <input className="input" name="job_title" placeholder="Job title" required />
        <input className="input" name="company" placeholder="Company (optional)" />
        <textarea className="input min-h-56" name="job_description" placeholder="Paste the full job description" required />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button className="button-primary" type="submit">
          Analyze resume
        </button>
      </form>

      {analysis ? (
        <>
          <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
            <div className="panel p-6">
              <ScoreChart score={analysis.resume_score} />
            </div>
            <div className="panel p-6">
              <SkillMatchChart matched={analysis.keyword_hits.length} missing={analysis.missing_skills.length} />
            </div>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="panel p-6">
              <h2 className="font-semibold">Missing skills</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {analysis.missing_skills.map((skill) => (
                  <span key={skill} className="rounded-full bg-coral/10 px-3 py-1 text-sm font-medium text-coral">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <div className="panel p-6">
              <h2 className="font-semibold">Strengths</h2>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                {analysis.strengths.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="panel p-6">
              <h2 className="font-semibold">Improvements</h2>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                {analysis.improvements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
          {analysis.ai_feedback ? (
            <div className="panel p-6">
              <h2 className="font-semibold">OpenAI feedback</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{analysis.ai_feedback}</p>
            </div>
          ) : null}
          <div className="panel flex items-center justify-between p-6">
            <div>
              <h2 className="font-semibold">Download report</h2>
              <p className="mt-1 text-sm text-slate-500">Generate a PDF summary for sharing or interviews.</p>
            </div>
            <button className="button-secondary" type="button" onClick={onDownloadReport}>
              Download PDF
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
