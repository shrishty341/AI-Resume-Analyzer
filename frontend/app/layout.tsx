import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Resume Analyzer",
  description: "Analyze resumes, score job fit, and generate actionable improvements."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

