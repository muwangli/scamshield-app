"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Clock3,
  Megaphone,
  Rocket,
  Sparkles,
  Users,
} from "lucide-react";
import { Header } from "@/components/Header";
import { OwnerGate } from "@/components/OwnerGate";
import { PageIntro } from "@/components/PageIntro";
import { initials, relativeTime } from "@/lib/utils";

type StatsPayload = {
  overview: {
    totalMembers: number;
    activeCampaigns: number;
    vulnerabilityRate: number;
    lastTestLaunchedAt: string | null;
    consented: number;
  };
  activity: Array<{
    id: string;
    memberName: string;
    employeeId: string;
    simulation: string;
  }>;
};

const FILLER_ACTIVITY = [
  {
    id: "filler-1",
    memberName: "Jordan Blake",
    employeeId: "EMP-214",
    simulation: "Bank alert drill",
  },
  {
    id: "filler-2",
    memberName: "Sam Rivera",
    employeeId: "EMP-088",
    simulation: "Package fee bait",
  },
  {
    id: "filler-3",
    memberName: "Casey Ng",
    employeeId: "EMP-331",
    simulation: "IT lockout link",
  },
  {
    id: "filler-4",
    memberName: "Riley Chen",
    employeeId: "EMP-512",
    simulation: "Shared-doc SMS",
  },
];

const FILLER_QUEUE = [
  { title: "Vendor invoice lure", when: "Tomorrow · 9:30 AM", channel: "Email" },
  { title: "Missed delivery fee", when: "Wed · 2:00 PM", channel: "Email" },
  { title: "Helpdesk callback", when: "Fri · 11:15 AM", channel: "Call" },
];

const FILLER_TIPS = [
  "Hover links before you tap—lookalike domains love urgency.",
  "If a message rushes you, slow down on purpose.",
  "Open the official app yourself instead of using inbox buttons.",
];

export default function CommandCenterPage() {
  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [launching, setLaunching] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/stats");
    const data = (await res.json()) as StatsPayload;
    setStats(data);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function launchQuickTest() {
    setLaunching(true);
    setMessage(null);
    try {
      const [membersRes, templatesRes] = await Promise.all([
        fetch("/api/members"),
        fetch("/api/templates"),
      ]);
      const { members } = (await membersRes.json()) as {
        members: Array<{ id: string; consentVerified: boolean }>;
      };
      const { templates } = (await templatesRes.json()) as {
        templates: Array<{ id: string }>;
      };
      const consented = members.filter((m) => m.consentVerified).map((m) => m.id);
      if (!templates[0] || consented.length === 0) {
        setMessage("Need at least one opted-in member and a template.");
        return;
      }
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: templates[0].id,
          memberIds: consented,
          name: "Quick sandbox test",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error ?? "Launch failed.");
        return;
      }
      setMessage(data.message);
      await load();
    } finally {
      setLaunching(false);
    }
  }

  const riskHigh = (stats?.overview.vulnerabilityRate ?? 0) >= 10;
  const tip = FILLER_TIPS[(stats?.overview.activeCampaigns ?? 0) % FILLER_TIPS.length];
  const activity = useMemo(() => {
    const live = stats?.activity ?? [];
    if (live.length >= 4) return live.slice(0, 6);
    const needed = 4 - live.length;
    return [...live, ...FILLER_ACTIVITY.slice(0, needed)];
  }, [stats?.activity]);

  return (
    <OwnerGate>
    <main>
      <Header />
      <PageIntro
        title="Command Center"
        subtitle="Launch drills, watch click patterns, and keep the team sharp."
      />

      <section className="grid grid-cols-2 gap-3">
        <article className="card rise p-4">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-50 text-primary">
            <Users className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Members
          </p>
          <p className="display mt-1 text-3xl font-bold">
            {stats?.overview.totalMembers ?? "—"}
          </p>
        </article>

        <article className="card rise rise-delay-1 p-4">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-50 text-primary">
            <Megaphone className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Live campaigns
          </p>
          <p className="display mt-1 text-3xl font-bold">
            {stats?.overview.activeCampaigns ?? "—"}
          </p>
        </article>

        <article className="card rise rise-delay-2 col-span-2 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-50 text-warn">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                  Click rate
                </p>
                <p className="display mt-1 text-3xl font-bold">
                  {stats ? `${stats.overview.vulnerabilityRate}%` : "—"}
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                riskHigh ? "bg-orange-50 text-warn" : "bg-emerald-50 text-success"
              }`}
            >
              {riskHigh ? "Needs coaching" : "Looking steady"}
            </span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-teal-100/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-700 to-teal-400 transition-all"
              style={{
                width: `${Math.min(stats?.overview.vulnerabilityRate ?? 0, 100)}%`,
              }}
            />
          </div>
        </article>
      </section>

      <section className="card mt-5 rise rise-delay-2 overflow-hidden p-0">
        <div className="flex items-start gap-3 bg-gradient-to-br from-[#0b1f1c] to-[#134e4a] px-5 py-5 text-white">
          <Sparkles className="mt-0.5 h-5 w-5 text-teal-200" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-200">
              Today&apos;s tip
            </p>
            <p className="mt-2 text-sm leading-relaxed text-teal-50">{tip}</p>
          </div>
        </div>
      </section>

      <section className="mt-7">
        <h2 className="display text-xl font-bold">Quick actions</h2>
        <p className="mt-1 text-sm text-muted">Add people or fire a sandbox drill.</p>
        <div className="mt-3 grid gap-2">
          <Link href="/members" className="btn btn-primary w-full">
            + Add member
          </Link>
          <button
            type="button"
            className="btn btn-secondary w-full"
            onClick={() => void launchQuickTest()}
            disabled={launching}
          >
            <Rocket className="h-4 w-4" />
            {launching ? "Launching…" : "Launch new test"}
          </button>
        </div>
        <p className="mt-3 text-xs text-muted">
          Last test launched {relativeTime(stats?.overview.lastTestLaunchedAt ?? null)}
        </p>
        {message && (
          <p className="mt-2 rounded-2xl bg-teal-50 px-3 py-2 text-sm text-teal-900">
            {message}
          </p>
        )}
      </section>

      <section className="mt-7">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="display text-xl font-bold">Upcoming drills</h2>
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Sample queue
          </span>
        </div>
        <div className="space-y-2">
          {FILLER_QUEUE.map((item, i) => (
            <article
              key={item.title}
              className={`card flex items-center justify-between gap-3 p-4 rise rise-delay-${Math.min(i + 1, 3)}`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-primary shadow-sm">
                  <Clock3 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-muted">
                    {item.when} · {item.channel}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </article>
          ))}
        </div>
      </section>

      <section className="mt-7">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="display text-xl font-bold">Recent activity</h2>
          <Link href="/stats" className="text-sm font-semibold text-primary">
            View log
          </Link>
        </div>
        <div className="card overflow-hidden">
          {activity.map((item, index) => (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-3 px-4 py-3 ${
                index < activity.length - 1 ? "border-b border-border/80" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-100 text-xs font-bold text-teal-900">
                  {initials(item.memberName)}
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.memberName}</p>
                  <p className="text-[11px] text-muted">{item.employeeId}</p>
                </div>
              </div>
              <p className="max-w-[45%] text-right text-sm text-slate-700">
                {item.simulation}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
    </OwnerGate>
  );
}
