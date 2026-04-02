import { Analysis, AdminAnalytics, Resume, User } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers || undefined);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store"
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(payload.detail || "Request failed");
  }

  return response.json() as Promise<T>;
}

export async function signup(payload: { email: string; full_name: string; password: string }) {
  return request<User>("/api/auth/signup", { method: "POST", body: JSON.stringify(payload) });
}

export async function login(payload: { email: string; password: string }) {
  return request<{ access_token: string; token_type: string; user: User }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function currentUser(token: string) {
  return request<User>("/api/auth/me", {}, token);
}

export async function fetchResumes(token: string) {
  return request<Resume[]>("/api/resumes/", {}, token);
}

export async function uploadResume(token: string, formData: FormData) {
  return request<Resume>("/api/resumes/upload", { method: "POST", body: formData }, token);
}

export async function analyzeResume(
  token: string,
  payload: { resume_id: number; job_title: string; company?: string; job_description: string }
) {
  return request<Analysis>("/api/analysis/", { method: "POST", body: JSON.stringify(payload) }, token);
}

export async function fetchHistory(token: string) {
  return request<Analysis[]>("/api/analysis/history", {}, token);
}

export async function fetchAdminUsers(token: string) {
  return request<User[]>("/api/admin/users", {}, token);
}

export async function fetchAdminAnalytics(token: string) {
  return request<AdminAnalytics>("/api/admin/analytics", {}, token);
}

export async function fetchReportPath(token: string, analysisId: number) {
  return request<{ download_path: string }>(`/api/analysis/${analysisId}/report`, {}, token);
}
