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
      <main className="grid min-h-dvh place-items-center bg-slate-100">
        <p className="text-sm text-muted">Loading secure session…</p>
      </main>
    );
  }

  const kind = landingKindFor(data.template);
  const name = data.member?.name?.split(" ")[0] || "there";

  return (
    <main data-sim-bleed className="min-h-dvh bg-[#e8eef5]">
      {kind === "bank" && (
        <BankLanding name={name} busy={busy} onContinue={finish} />
      )}
      {kind === "package" && (
        <PackageLanding name={name} busy={busy} onContinue={finish} />
      )}
      {kind === "it" && <ItLanding name={name} busy={busy} onContinue={finish} />}
      {(kind === "sms" || kind === "generic") && (
        <GenericLanding kind={kind} name={name} busy={busy} onContinue={finish} />
      )}
    </main>
  );
}

function BankLanding({
  name,
  busy,
  onContinue,
}: {
  name: string;
  busy: boolean;
  onContinue: () => void;
}) {
  return (
    <div className="mx-auto min-h-dvh max-w-lg bg-white shadow-xl">
      <header className="bg-[#0b1f3a] px-5 py-4 text-white">
        <p className="font-serif text-xl font-bold">Apex National</p>
        <p className="text-xs text-slate-300">Online Banking · Security</p>
      </header>
      <div className="px-5 py-8">
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          Unusual sign-in detected. Session locked until verified.
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Verify it&apos;s you</h1>
        <p className="mt-2 text-sm text-slate-600">
          Hi {name}, confirm this activity to restore full account access.
        </p>
        <div className="mt-6 space-y-3">
          <label className="block text-xs font-semibold uppercase text-slate-500">
            Online ID
            <input
              className="field mt-1"
              placeholder="Username"
              autoComplete="off"
              name="fake-user"
              onFocus={onContinue}
            />
          </label>
          <label className="block text-xs font-semibold uppercase text-slate-500">
            Password
            <input
              className="field mt-1"
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              name="fake-pass"
              onFocus={onContinue}
            />
          </label>
          <p className="text-[11px] text-slate-400">
            Nothing you type here is stored.
          </p>
          <button
            type="button"
            className="btn w-full bg-[#0b1f3a] text-white"
            disabled={busy}
            onClick={onContinue}
          >
            {busy ? "Securing…" : "Secure my account"}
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
    <div className="mx-auto min-h-dvh max-w-lg bg-white shadow-xl">
      <header className="bg-[#ff6600] px-5 py-4 text-white">
        <p className="text-xl font-extrabold tracking-tight">SwiftParcel</p>
        <p className="text-xs text-orange-100">Shipment held at depot</p>
      </header>
      <div className="px-5 py-8">
        <h1 className="text-2xl font-bold">Confirm delivery details</h1>
        <p className="mt-2 text-sm text-slate-600">
          {name}, your package couldn&apos;t be left at the address on file. Confirm
          details to reschedule.
        </p>
        <div className="mt-5 rounded-xl border border-slate-200 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Tracking</span>
            <span className="font-mono font-semibold">SP94829173</span>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-slate-500">Status</span>
            <span className="font-semibold">Held at local facility</span>
          </div>
        </div>
        <button
          type="button"
          className="btn mt-6 w-full bg-[#111111] text-white"
          disabled={busy}
          onClick={onContinue}
        >
          {busy ? "Loading…" : "Confirm delivery details"}
        </button>
      </div>
    </div>
  );
}

function ItLanding({
  name,
  busy,
  onContinue,
}: {
  name: string;
  busy: boolean;
  onContinue: () => void;
}) {
  return (
    <div className="mx-auto min-h-dvh max-w-lg bg-[#0f172a] text-white shadow-xl">
      <div className="border-b border-white/10 px-5 py-4">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
          Corporate Security
        </p>
        <p className="mt-1 text-lg font-bold">Access suspended</p>
      </div>
      <div className="px-5 py-8">
        <div className="mb-4 inline-flex rounded bg-red-500/20 px-2 py-1 text-xs font-bold text-red-300">
          ACTION REQUIRED · 29:14 remaining
        </div>
        <h1 className="text-2xl font-bold">Verify your identity</h1>
        <p className="mt-2 text-sm text-slate-300">
          {name}, your workspace sign-in was locked after failed authentication attempts.
        </p>
        <button
          type="button"
          className="btn mt-8 w-full bg-blue-600 text-white"
          disabled={busy}
          onClick={onContinue}
        >
          {busy ? "Verifying…" : "Continue to verification"}
        </button>
        <button
          type="button"
          className="btn mt-2 w-full border border-white/20 bg-transparent text-slate-200"
          onClick={onContinue}
        >
          Open secure SSO portal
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
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center bg-white px-5 py-10 shadow-xl">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
        {kind === "sms" ? "Secure document share" : "Account notice"}
      </p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">
        {kind === "sms" ? `${name}, open the confidential file` : "Confirm your session"}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        This page is only shown after someone engages a simulation link.
      </p>
      <button
        type="button"
        className="btn btn-primary mt-6 w-full"
        disabled={busy}
        onClick={onContinue}
      >
        Continue
      </button>
    </div>
  );
}
