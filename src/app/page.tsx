"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Megaphone,
  Rocket,
  Shield,
  Users,
} from "lucide-react";
import { Header } from "@/components/Header";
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
        setMessage("Need at least one consented member and a template.");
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

  return (
    <main>
      <Header />
      <PageIntro
        title="Command Center"
        subtitle="Security health overview for all active phishing simulation campaigns."
      />

      <section className="space-y-3">
        <article className="card rise flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Total Members
              </p>
              <p className="text-3xl font-bold">{stats?.overview.totalMembers ?? "—"}</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-success">
            +{stats?.overview.consented ?? 0} consented
          </span>
        </article>

        <article className="card rise rise-delay-1 flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary">
              <Megaphone className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Active Campaigns
              </p>
              <p className="text-3xl font-bold">
                {stats?.overview.activeCampaigns ?? "—"}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-primary">
            {stats?.overview.activeCampaigns ?? 0} Live
          </span>
        </article>

        <article className="card rise rise-delay-2 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-danger">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Vulnerability Rate
                </p>
                <p className="text-3xl font-bold">
                  {stats ? `${stats.overview.vulnerabilityRate}%` : "—"}
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                riskHigh ? "bg-red-50 text-danger" : "bg-emerald-50 text-success"
              }`}
            >
              {riskHigh ? "High Risk" : "Stable"}
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-red-100">
            <div
              className="h-full rounded-full bg-danger transition-all"
              style={{
                width: `${Math.min(stats?.overview.vulnerabilityRate ?? 0, 100)}%`,
              }}
            />
          </div>
        </article>
      </section>

      <section className="mt-7">
        <h2 className="text-xl font-bold">Quick Actions</h2>
        <p className="mt-1 text-sm text-muted">
          Enroll consented members or launch a sandboxed simulation.
        </p>
        <div className="mt-3 grid gap-2">
          <Link href="/members" className="btn btn-primary w-full">
            + Add Member
          </Link>
          <button
            type="button"
            className="btn btn-secondary w-full"
            onClick={() => void launchQuickTest()}
            disabled={launching}
          >
            <Rocket className="h-4 w-4" />
            {launching ? "Launching…" : "Launch New Test"}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          Last Test Launched {relativeTime(stats?.overview.lastTestLaunchedAt ?? null)}
        </p>
        {message && (
          <p className="mt-2 rounded-xl bg-blue-50 px-3 py-2 text-sm text-primary">
            {message}
          </p>
        )}
      </section>

      <section className="card mt-7 overflow-hidden bg-gradient-to-b from-slate-900 to-navy text-white">
        <div className="relative px-5 pb-4 pt-8">
          <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-primary/30 ring-8 ring-primary/20">
            <Shield className="h-14 w-14 text-sky-200" />
          </div>
          <h3 className="mt-5 text-center text-lg font-bold">Network Resilience Map</h3>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center text-xs">
            <div>
              <p className="text-slate-400">Member Trust</p>
              <p className="text-base font-semibold">
                {stats
                  ? `${Math.max(100 - stats.overview.vulnerabilityRate, 0).toFixed(1)}%`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Cyber Awareness</p>
              <p className="text-base font-semibold">
                {(stats?.overview.consented ?? 0) * 120}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Active Simulations</p>
              <p className="text-base font-semibold">
                {stats?.overview.activeCampaigns ?? 0}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Security Incidents</p>
              <p className="text-base font-semibold">
                {Math.round((stats?.overview.vulnerabilityRate ?? 0) / 7)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-7">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-xl font-bold">Recent Activity</h2>
          <Link href="/stats" className="text-sm font-semibold text-primary">
            View Detailed Log
          </Link>
        </div>
        <div className="card overflow-hidden">
          <div className="grid grid-cols-[1.2fr_1fr] border-b border-border px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
            <span>Member</span>
            <span>Simulation</span>
          </div>
          {(stats?.activity.length ? stats.activity : []).map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[1.2fr_1fr] items-center gap-2 border-b border-border px-4 py-3 last:border-b-0"
            >
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-primary">
                  {initials(item.memberName)}
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.memberName}</p>
                  <p className="text-[11px] text-muted">{item.employeeId}</p>
                </div>
              </div>
              <p className="text-sm text-slate-700">{item.simulation}</p>
            </div>
          ))}
          {!stats?.activity.length && (
            <p className="px-4 py-6 text-center text-sm text-muted">
              No simulations yet. Launch a sandbox test to populate activity.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
