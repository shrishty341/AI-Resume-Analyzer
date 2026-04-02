export type User = {
  id: number;
  email: string;
  full_name: string;
  role: "user" | "admin";
  is_active: boolean;
  created_at: string;
};

export type Resume = {
  id: number;
  original_filename: string;
  file_type: string;
  job_title?: string | null;
  extracted_text: string;
  created_at: string;
};

export type Analysis = {
  id: number;
  resume_id: number;
  job_description_id: number;
  match_percentage: number;
  resume_score: number;
  extracted_skills: string[];
  missing_skills: string[];
  strengths: string[];
  improvements: string[];
  keyword_hits: string[];
  experience_summary: string;
  education_summary: string;
  project_summary: string;
  ai_feedback?: string | null;
  created_at: string;
};

export type AdminAnalytics = {
  total_users: number;
  total_resumes: number;
  total_analyses: number;
  average_resume_score: number;
};

