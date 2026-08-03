"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Info,
  Link2,
  ScanSearch,
  ShieldCheck,
} from "lucide-react";
import type { Member, RedFlag, Template } from "@/lib/types";

type Payload = {
  delivery: { status: string; trackToken: string };
  template?: Template;
  member?: Member;
};

const iconFor = (category: string) => {
  if (category.includes("HOOK")) return Bell;
  if (category.includes("DESTINATION")) return Link2;
  return ScanSearch;
};

export default function RevealPage() {
  const params = useParams<{ token: string }>();
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.token) return;
    void (async () => {
      // Prefer GET if click already recorded on /sim; otherwise mark click here.
      let res = await fetch(`/api/track/${params.token}`);
      let json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "This training link is invalid.");
        return;
      }
      const status = (json as Payload).delivery?.status;
      if (status === "sent" || status === "queued") {
        res = await fetch(`/api/track/${params.token}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "click" }),
        });
        json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "This training link is invalid.");
          return;
        }
      }
      setData(json as Payload);
    })();
  }, [params.token]);

  if (error) {
    return (
      <main className="mx-auto min-h-dvh max-w-[480px] bg-slate-50 px-4 py-10">
        <div className="card p-6 text-center">
          <h1 className="text-xl font-bold">Link not found</h1>
          <p className="mt-2 text-sm text-muted">{error}</p>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-[480px] items-center justify-center bg-slate-50">
        <p className="text-sm text-muted">Loading your safety lesson…</p>
      </main>
    );
  }

  const flags: RedFlag[] = data.template?.redFlags ?? [];

  return (
    <main className="-mx-4 -mt-4 min-h-dvh bg-slate-100 pb-10">
      <section className="bg-primary px-5 pb-10 pt-12 text-center text-white">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-4 ring-white/20">
          <ShieldCheck className="h-9 w-9" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">This was a Safety Test</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-blue-100">
          Don&apos;t worry—this wasn&apos;t a real threat. But in the real world, a single
          click can compromise your entire network.
        </p>
      </section>

      <div className="space-y-4 px-4 -mt-5">
        <article className="card rise p-4">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
              <Info className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold">
                You just clicked a simulated phishing link.
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {data.member
                  ? `${data.member.name}, this message was part of your team's consented ScamShield training.`
                  : "This message was part of an internal training program."}{" "}
                Phishing remains one of the primary ways attackers gain access to systems.
                No personal data was collected.
              </p>
            </div>
          </div>
        </article>

        <div className="rise rise-delay-1 pt-2">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
            Recognizing the Attack
          </p>
          <h2 className="mt-1 text-2xl font-bold">Red Flags You Missed</h2>
        </div>

        {flags.map((flag, index) => {
          const Icon = iconFor(flag.category);
          return (
            <article
              key={flag.title}
              className={`card p-4 rise rise-delay-${Math.min(index + 1, 3)}`}
            >
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">
                <Icon className="h-4 w-4" />
                {flag.category}
              </div>
              <h3 className="text-lg font-bold">{flag.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{flag.body}</p>
              <p className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-warn">
                <ShieldCheck className="h-4 w-4" />
                {flag.risk}
              </p>
            </article>
          );
        })}

        <article className="card overflow-hidden">
          <div className="flex h-40 items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-800">
            <div className="h-20 w-20 rotate-12 rounded-2xl bg-gradient-to-br from-sky-400 to-primary shadow-[0_0_40px_rgba(56,189,248,0.45)]" />
          </div>
          <div className="p-4">
            <h3 className="text-lg font-bold">Master Your Resilience</h3>
            <p className="mt-1 text-sm text-muted">
              Every simulation is a learning opportunity. You&apos;ve completed 1/5 modules
              in the &quot;Phishing Fundamentals&quot; path.
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-blue-100">
              <div className="h-full w-1/5 rounded-full bg-primary" />
            </div>
            <div className="mt-2 flex justify-between text-[11px] font-bold uppercase tracking-wide text-muted">
              <span>Course Progress: 20%</span>
              <span>4 Modules Remaining</span>
            </div>
          </div>
        </article>

        <article className="rounded-2xl bg-navy p-5 text-white shadow-lg">
          <h3 className="text-xl font-bold">Next Steps</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {[
              "Review the simulation details",
              "Complete the 2-minute safety quiz",
              "Update your browser security settings",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" />
                {item}
              </li>
            ))}
          </ul>
          <Link href="/stats" className="btn btn-primary mt-5 w-full">
            Start Learning Module
            <ArrowRight className="h-4 w-4" />
          </Link>
        </article>

        <footer className="px-1 pb-4 pt-2 text-center">
          <div className="mb-2 inline-flex items-center gap-2 font-bold">
            <ShieldCheck className="h-5 w-5 text-primary" />
            ScamShield
          </div>
          <p className="text-sm text-muted">
            Great job learning! Knowledge is your best firewall.
          </p>
          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              className="text-xs font-bold uppercase tracking-wide text-slate-500"
            >
              Report Real Scam
            </button>
            <Link href="/" className="btn btn-primary px-4 py-2 text-sm">
              Return to Safety Tips
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
