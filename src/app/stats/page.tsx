"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { OwnerGate } from "@/components/OwnerGate";
import { PageIntro } from "@/components/PageIntro";

type Stats = {
  overview: {
    vulnerabilityRate: number;
    totalDeliveries: number;
    engaged: number;
    consented: number;
    totalMembers: number;
    activeCampaigns: number;
  };
  byTemplate: Array<{
    title: string;
    channel: string;
    fails: number;
    total: number;
  }>;
  perMember: Array<{
    member: { id: string; name: string; email: string };
    sent: number;
    fails: number;
    passes: number;
    result: string;
    vulnerableTo: string[];
  }>;
  trend: Array<{ label: string; sent: number; fails: number; rate: number }>;
};

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    void fetch("/api/stats")
      .then((r) => r.json())
      .then((data: Stats) => setStats(data));
  }, []);

  const maxTrend = Math.max(1, ...(stats?.trend.map((t) => t.rate) ?? [1]));

  return (
    <OwnerGate>
    <main>
      <Header />
      <PageIntro
        title="Results Dashboard"
        subtitle="Pass/fail per person, scam-type vulnerabilities, and engagement trends over time."
      />

      <section className="grid grid-cols-2 gap-3">
        <article className="card p-4">
          <p className="text-xs font-semibold uppercase text-muted">Fail rate</p>
          <p className="mt-1 text-3xl font-bold text-danger">
            {stats ? `${stats.overview.vulnerabilityRate}%` : "—"}
          </p>
        </article>
        <article className="card p-4">
          <p className="text-xs font-semibold uppercase text-muted">Simulations</p>
          <p className="mt-1 text-3xl font-bold">
            {stats?.overview.totalDeliveries ?? "—"}
          </p>
        </article>
        <article className="card p-4">
          <p className="text-xs font-semibold uppercase text-muted">Engaged</p>
          <p className="mt-1 text-3xl font-bold text-warn">
            {stats?.overview.engaged ?? "—"}
          </p>
        </article>
        <article className="card p-4">
          <p className="text-xs font-semibold uppercase text-muted">Campaigns</p>
          <p className="mt-1 text-3xl font-bold text-primary">
            {stats?.overview.activeCampaigns ?? "—"}
          </p>
        </article>
      </section>

      <section className="card mt-5 p-4">
        <h2 className="text-lg font-bold">Trend over time</h2>
        <p className="mt-1 text-sm text-muted">Weekly engagement (click/reply) rate.</p>
        <div className="mt-5 flex h-36 items-end gap-2">
          {(stats?.trend ?? []).map((bucket) => (
            <div key={bucket.label} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-28 w-full items-end rounded-lg bg-slate-100">
                <div
                  className="w-full rounded-lg bg-primary transition-all"
                  style={{ height: `${(bucket.rate / maxTrend) * 100 || 4}%` }}
                  title={`${bucket.rate}%`}
                />
              </div>
              <span className="text-[11px] font-semibold text-muted">{bucket.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="mb-3 text-lg font-bold">Vulnerability by scam type</h2>
        <div className="space-y-3">
          {(stats?.byTemplate.length ? stats.byTemplate : []).map((row) => {
            const rate = row.total ? Math.round((row.fails / row.total) * 100) : 0;
            return (
              <article key={row.title} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{row.title}</p>
                    <p className="text-xs uppercase tracking-wide text-muted">
                      {row.channel}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-danger">{rate}%</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-danger"
                    style={{ width: `${rate}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted">
                  {row.fails} engaged / {row.total} sent
                </p>
              </article>
            );
          })}
          {!stats?.byTemplate.length && (
            <p className="card p-4 text-sm text-muted">
              Launch a campaign to see which scam types people fall for.
            </p>
          )}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="mb-3 text-lg font-bold">Pass / fail by member</h2>
        <div className="space-y-3">
          {(stats?.perMember ?? []).map((row) => (
            <article key={row.member.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{row.member.name}</p>
                  <p className="text-sm text-muted">{row.member.email}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase ${
                    row.result === "fail"
                      ? "bg-red-50 text-danger"
                      : row.result === "pass"
                        ? "bg-emerald-50 text-success"
                        : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {row.result}
                </span>
              </div>
              <p className="mt-3 text-xs text-muted">
                Sent {row.sent} · Failed {row.fails} · Passed {row.passes}
              </p>
              {row.vulnerableTo.length > 0 && (
                <p className="mt-1 text-sm">
                  Most vulnerable to:{" "}
                  <span className="font-semibold">{row.vulnerableTo.join(", ")}</span>
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
    </OwnerGate>
  );
}
