"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Shield } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const [email, setEmail] = useState("owner@scamshield.app");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login failed.");
        return;
      }
      if (data.user?.role === "trainee") {
        router.replace("/trainee");
        return;
      }
      router.replace(next.startsWith("/") ? next : "/");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col justify-center px-4 py-10">
      <div className="mb-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-teal-500 text-white shadow-[0_12px_28px_rgba(15,118,110,0.35)]">
          <Shield className="h-7 w-7" />
        </div>
        <h1 className="display mt-4 text-3xl font-bold">Owner login</h1>
        <p className="mt-2 text-sm text-muted">
          Separate workspace account for launching drills and viewing results.
        </p>
      </div>

      <form onSubmit={(e) => void onSubmit(e)} className="card space-y-3 p-5">
        <input
          className="field"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Owner email"
          required
        />
        <input
          className="field"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
        />
        {error && <p className="text-sm text-danger">{error}</p>}
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>
          {busy ? "Signing in…" : "Sign in as owner"}
        </button>
        <p className="text-center text-xs text-muted">
          Default owner: <span className="font-semibold">owner@scamshield.app</span> /{" "}
          <span className="font-semibold">scamshield</span>
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Clicked a training email? Finish the lesson first — trainees sign up after a missed
        question.{" "}
        <Link href="/trainee" className="font-semibold text-primary">
          Trainee home
        </Link>
      </p>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-dvh place-items-center">
          <p className="text-sm text-muted">Loading login…</p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
