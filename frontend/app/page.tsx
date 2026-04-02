import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-10 lg:px-12">
      <section className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="panel overflow-hidden p-8 lg:p-12">
          <div className="mb-8 inline-flex rounded-full border border-tide/20 bg-mist px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-tide">
            Interview-ready SaaS
          </div>
          <h1 className="max-w-3xl font-display text-5xl leading-tight text-ink md:text-6xl">
            Turn every resume into a measurable job-fit story.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-600">
            Upload PDF or DOCX resumes, extract skills and experience, match against job descriptions,
            and deliver recruiter-style feedback with dashboards, charts, and downloadable reports.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/signup" className="button-primary">
              Create account
            </Link>
            <Link href="/login" className="button-secondary">
              Sign in
            </Link>
          </div>
        </div>
        <div className="panel p-6 lg:p-8">
          <div className="rounded-[2rem] bg-ink p-6 text-white">
            <p className="text-sm uppercase tracking-[0.3em] text-white/60">How it works</p>
            <div className="mt-6 space-y-4">
              {[
                "Secure JWT signup and login with user and admin roles.",
                "Drag in resumes, parse PDF or DOCX, and store structured text.",
                "Run AI-assisted analysis for keyword fit, scoring, and improvement guidance.",
                "Track history and admin analytics in responsive dashboards."
              ].map((text, index) => (
                <div key={text} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs font-semibold text-coral">0{index + 1}</p>
                  <p className="mt-1 text-sm text-white/80">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

