import Link from "next/link";

import { SignupForm } from "@/components/forms/signup-form";


export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="panel w-full max-w-md p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-tide">Get started</p>
        <h1 className="mt-3 font-display text-4xl">Create account</h1>
        <p className="mt-2 text-sm text-slate-500">Launch your own AI-powered resume review workflow.</p>
        <div className="mt-6">
          <SignupForm />
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Already have an account? <Link href="/login" className="font-semibold text-tide">Sign in</Link>
        </p>
      </div>
    </main>
  );
}

