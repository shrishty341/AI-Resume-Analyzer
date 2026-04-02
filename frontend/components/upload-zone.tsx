"use client";

import { useRef, useState } from "react";

import { uploadResume } from "@/lib/api";
import { getToken } from "@/lib/auth";


export function UploadZone({ onUploaded }: { onUploaded: () => void }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onSubmit(formData: FormData) {
    const token = getToken();
    if (!token) {
      setError("Please sign in again.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await uploadResume(token, formData);
      onUploaded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={onSubmit} className="panel space-y-4 p-6">
      <div
        className={`rounded-[2rem] border-2 border-dashed p-8 text-center transition ${
          dragging ? "border-coral bg-coral/10" : "border-tide/30 bg-mist"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const files = event.dataTransfer.files;
          if (files.length && inputRef.current) {
            const target = inputRef.current as HTMLInputElement & { files: FileList | null };
            target.files = files;
          }
        }}
      >
        <p className="font-semibold">Drag and drop a resume or choose a file</p>
        <p className="mt-2 text-sm text-slate-500">Supports PDF and DOCX up to 5 MB</p>
        <input
          ref={inputRef}
          className="mt-6 block w-full text-sm"
          type="file"
          name="file"
          accept=".pdf,.docx"
          required
        />
      </div>
      <input className="input" name="job_title" placeholder="Optional target job title" />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button className="button-primary" type="submit" disabled={loading}>
        {loading ? "Uploading..." : "Upload resume"}
      </button>
    </form>
  );
}
