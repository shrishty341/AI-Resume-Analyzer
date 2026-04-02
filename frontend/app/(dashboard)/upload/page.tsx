"use client";

import { useEffect, useState } from "react";

import { UploadZone } from "@/components/upload-zone";
import { fetchResumes } from "@/lib/api";
import { getToken } from "@/lib/auth";
import type { Resume } from "@/lib/types";


export default function UploadPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);

  const load = async () => {
    const token = getToken();
    if (!token) {
      return;
    }
    const items = await fetchResumes(token);
    setResumes(items);
  };

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <UploadZone onUploaded={() => void load()} />
      <div className="panel p-6">
        <h2 className="text-xl font-semibold">Uploaded resumes</h2>
        <div className="mt-4 space-y-3">
          {resumes.map((resume) => (
            <div key={resume.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
              <div>
                <p className="font-medium">{resume.original_filename}</p>
                <p className="text-sm text-slate-500">{resume.file_type} resume</p>
              </div>
              <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-tide">
                #{resume.id}
              </span>
            </div>
          ))}
          {resumes.length === 0 ? <p className="text-slate-500">No resumes uploaded yet.</p> : null}
        </div>
      </div>
    </div>
  );
}

