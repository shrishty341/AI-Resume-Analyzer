import Link from "next/link";

import { LoginForm } from "@/components/forms/login-form";


export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="panel w-full max-w-md p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-tide">Welcome back</p>
        <h1 className="mt-3 font-display text-4xl">Sign in</h1>
        <p className="mt-2 text-sm text-slate-500">Use your account to continue analyzing resumes.</p>
        <div className="mt-6">
          <LoginForm />
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Need an account? <Link href="/signup" className="font-semibold text-tide">Create one</Link>
        </p>
      </div>
    </main>
  );
}

