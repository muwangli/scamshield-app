"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const passed = params.get("result") === "pass";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [simulation, setSimulation] = useState("your drill");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    void fetch(`/api/auth/signup-prefetch?token=${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((data: { name?: string; email?: string; simulation?: string; error?: string }) => {
        if (data.error) {
          setError(data.error);
          return;
        }
        setName(data.name ?? "");
        setEmail(data.email ?? "");
        setSimulation(data.simulation ?? "your drill");
      });
  }, [token]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not create account.");
        return;
      }
      router.replace("/trainee");
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <main className="mx-auto max-w-[480px] px-4 py-16 text-center">
        <h1 className="display text-2xl font-bold">Missing training link</h1>
        <p className="mt-2 text-sm text-muted">
          Open the signup page from a missed quiz in your simulation email.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col justify-center px-4 py-10">
      <div className="mb-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h1 className="display mt-4 text-3xl font-bold">Create your trainee account</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {passed ? (
            <>
              Nice work on <span className="font-semibold text-navy">{simulation}</span>. Create a
              trainee account to keep practicing — this is separate from the owner workspace.
            </>
          ) : (
            <>
              You missed a question on{" "}
              <span className="font-semibold text-navy">{simulation}</span>. Sign up so you can keep
              practicing — this is separate from the owner workspace.
            </>
          )}
        </p>
      </div>

      <form onSubmit={(e) => void onSubmit(e)} className="card space-y-3 p-5">
        <input
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          required
        />
        <input
          className="field"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
        />
        <input
          className="field"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Create a password (6+ characters)"
          minLength={6}
          required
        />
        {error && <p className="text-sm text-danger">{error}</p>}
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>
          {busy ? "Creating…" : "Create trainee account"}
        </button>
      </form>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-dvh place-items-center">
          <p className="text-sm text-muted">Loading signup…</p>
        </main>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
