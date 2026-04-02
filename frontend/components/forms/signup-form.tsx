"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { login, signup } from "@/lib/api";
import { saveAuth } from "@/lib/auth";


export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    try {
      const payload = {
        email: String(formData.get("email")),
        full_name: String(formData.get("full_name")),
        password: String(formData.get("password"))
      };
      await signup(payload);
      const response = await login({ email: payload.email, password: payload.password });
      saveAuth(response.access_token, response.user);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={onSubmit} className="space-y-4">
      <input className="input" name="full_name" placeholder="Full name" required />
      <input className="input" name="email" type="email" placeholder="Email" required />
      <input className="input" name="password" type="password" placeholder="Password" required minLength={8} />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button className="button-primary w-full" type="submit" disabled={loading}>
        {loading ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}

