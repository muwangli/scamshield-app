"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { landingKindFor, type LandingKind } from "@/lib/sim-content";
import type { Member, Template } from "@/lib/types";

type Payload = {
  delivery: { status: string; trackToken: string };
  template?: Template;
  member?: Member;
};

export default function SimulationLandingPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!params.token) return;
    void (async () => {
      const res = await fetch(`/api/track/${params.token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "click" }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Link expired.");
        return;
      }
      setData(json as Payload);
    })();
  }, [params.token]);

  function finish() {
    setBusy(true);
    router.push(`/reveal/${params.token}`);
  }

  if (error) {
    return (
      <main className="grid min-h-dvh place-items-center bg-slate-100 px-4">
        <p className="text-sm text-muted">{error}</p>
      </main>
    );
  }

  if (!data?.template) {
    return (
      <main className="grid min-h-dvh place-items-center bg-slate-50">
        <p className="text-sm text-slate-500">Loading…</p>
      </main>
    );
  }

  const kind = landingKindFor(data.template);
  const name = data.member?.name?.split(" ")[0] || "there";

  return (
    <main data-sim-bleed className="min-h-dvh bg-[#f3f4f6]">
      {kind === "bank" && (
        <BankLanding name={name} email={data.member?.email} busy={busy} onContinue={finish} />
      )}
      {kind === "package" && (
        <PackageLanding name={name} busy={busy} onContinue={finish} />
      )}
      {kind === "it" && (
        <ItLanding
          name={name}
          email={data.member?.email}
          busy={busy}
          onContinue={finish}
        />
      )}
      {(kind === "sms" || kind === "generic") && (
        <GenericLanding kind={kind} name={name} busy={busy} onContinue={finish} />
      )}
    </main>
  );
}

function BankLanding({
  name,
  email,
  busy,
  onContinue,
}: {
  name: string;
  email?: string;
  busy: boolean;
  onContinue: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-white shadow-sm">
      <header className="border-b border-slate-200 px-5 py-4">
        <p className="text-lg font-semibold tracking-tight text-slate-900">Apex National</p>
        <p className="text-xs text-slate-500">Online Banking</p>
      </header>
      <div className="flex flex-1 flex-col px-5 py-8">
        <h1 className="text-2xl font-semibold text-slate-900">Sign in to continue</h1>
        <p className="mt-2 text-sm text-slate-600">
          Hi {name}, confirm this sign-in to view activity details.
        </p>
        <div className="mt-8 space-y-3">
          <label className="block text-sm text-slate-700">
            Username
            <input
              className="field mt-1"
              defaultValue={email?.split("@")[0] || ""}
              autoComplete="username"
              onFocus={onContinue}
            />
          </label>
          <label className="block text-sm text-slate-700">
            Password
            <input
              className="field mt-1"
              type="password"
              placeholder="Enter password"
              autoComplete="current-password"
              onFocus={onContinue}
            />
          </label>
          <button
            type="button"
            className="btn mt-2 w-full bg-slate-900 text-white"
            disabled={busy}
            onClick={onContinue}
          >
            {busy ? "Opening lesson…" : "Sign in"}
          </button>
          <button type="button" className="w-full text-center text-sm text-blue-700" onClick={onContinue}>
            Forgot password?
          </button>
        </div>
      </div>
    </div>
  );
}

function PackageLanding({
  name,
  busy,
  onContinue,
}: {
  name: string;
  busy: boolean;
  onContinue: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-white shadow-sm">
      <header className="bg-slate-900 px-5 py-4 text-white">
        <p className="text-lg font-semibold">SwiftParcel</p>
        <p className="text-xs text-slate-300">Delivery update</p>
      </header>
      <div className="px-5 py-8">
        <h1 className="text-2xl font-semibold text-slate-900">Confirm delivery details</h1>
        <p className="mt-2 text-sm text-slate-600">
          {name}, we need a quick confirmation before the next delivery attempt.
        </p>
        <div className="mt-6 rounded-xl border border-slate-200 p-4 text-sm">
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Tracking</span>
            <span className="font-medium">SP94829173</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Status</span>
            <span className="font-medium">Address confirmation needed</span>
          </div>
        </div>
        <button
          type="button"
          className="btn mt-6 w-full bg-slate-900 text-white"
          disabled={busy}
          onClick={onContinue}
        >
          {busy ? "Opening lesson…" : "Continue"}
        </button>
      </div>
    </div>
  );
}

function ItLanding({
  name,
  email,
  busy,
  onContinue,
}: {
  name: string;
  email?: string;
  busy: boolean;
  onContinue: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-white shadow-sm">
      <header className="border-b border-slate-200 px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>
        <p className="text-lg font-semibold text-slate-900">Sign-in review</p>
      </header>
      <div className="px-5 py-8">
        <h1 className="text-2xl font-semibold text-slate-900">Verify it&apos;s you</h1>
        <p className="mt-2 text-sm text-slate-600">
          {name}, we paused sign-in on <span className="font-medium">{email || "your account"}</span> after
          a few unsuccessful attempts.
        </p>
        <button
          type="button"
          className="btn mt-8 w-full bg-blue-600 text-white"
          disabled={busy}
          onClick={onContinue}
        >
          {busy ? "Continuing…" : "Continue with email"}
        </button>
        <button
          type="button"
          className="btn mt-2 w-full border border-slate-200 bg-white text-slate-800"
          onClick={onContinue}
        >
          Use company SSO
        </button>
      </div>
    </div>
  );
}

function GenericLanding({
  kind,
  name,
  busy,
  onContinue,
}: {
  kind: LandingKind;
  name: string;
  busy: boolean;
  onContinue: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center bg-white px-5 py-10 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {kind === "sms" ? "Shared document" : "Account notice"}
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">
        {kind === "sms" ? `${name}, your file is ready` : "Continue to your notice"}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Open the secure page to view the details that were shared with you.
      </p>
      <button
        type="button"
        className="btn btn-primary mt-6 w-full"
        disabled={busy}
        onClick={onContinue}
      >
        Open
      </button>
    </div>
  );
}
