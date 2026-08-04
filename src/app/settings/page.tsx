"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { OwnerGate } from "@/components/OwnerGate";
import { PageIntro } from "@/components/PageIntro";

type Status = {
  configured: boolean;
  provider?: string;
  from: string | null;
  hint: string;
  appUrl?: string | null;
  spamTips?: string[];
};

export default function SettingsPage() {
  const [email, setEmail] = useState<Status | null>(null);
  const [twilio, setTwilio] = useState<Status | null>(null);

  useEffect(() => {
    void fetch("/api/email/status")
      .then((r) => r.json())
      .then((data: Status) => setEmail(data));
    void fetch("/api/twilio/status-config")
      .then((r) => r.json())
      .then((data: Status) => setTwilio(data));
  }, []);

  return (
    <OwnerGate>
    <main>
      <Header />
      <PageIntro
        title="Settings"
        subtitle="Email delivery, spam tips, and phone options."
      />

      <section className="space-y-3">
        <article className="card p-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-bold">Email delivery</h2>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                email?.configured
                  ? "bg-emerald-50 text-success"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {email == null ? "Checking…" : email.configured ? "Ready" : "Not configured"}
            </span>
          </div>
          {email && (
            <ul className="mt-3 space-y-1 text-sm">
              <li>
                <span className="text-muted">Provider:</span>{" "}
                <strong>{email.provider}</strong>
              </li>
              <li>
                <span className="text-muted">From:</span>{" "}
                <strong>{email.from ?? "—"}</strong>
              </li>
              <li>
                <span className="text-muted">APP_URL:</span>{" "}
                <strong>{email.appUrl ?? "not set"}</strong>
              </li>
              <li className="text-muted">{email.hint}</li>
            </ul>
          )}
          {email?.spamTips && email.spamTips.length > 0 && (
            <div className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
              <p className="font-semibold">Inbox tips</p>
              <ul className="mt-1 list-disc space-y-1 pl-4">
                {email.spamTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-3 text-xs text-muted">
            On Vercel: Settings → Environment Variables → set{" "}
            <code>APP_URL=https://your-app.vercel.app</code> (no trailing slash) → Redeploy.
          </p>
        </article>

        <article className="card p-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-bold">Phone / AI voice (Twilio)</h2>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                twilio?.configured
                  ? "bg-emerald-50 text-success"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {twilio == null
                ? "Checking…"
                : twilio.configured
                  ? "Ready"
                  : "Not configured"}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">
            Without Twilio, call templates use a realistic in-app phone UI + synthetic voice.
          </p>
          {twilio && (
            <ul className="mt-3 space-y-1 text-sm">
              <li>
                <span className="text-muted">From number:</span>{" "}
                <strong>{twilio.from ?? "—"}</strong>
              </li>
              <li className="text-muted">{twilio.hint}</li>
            </ul>
          )}
        </article>

        <article className="card p-4">
          <h2 className="font-bold">Accounts</h2>
          <p className="mt-1 text-sm text-muted">
            Owner login runs the workspace. People who miss a quiz question create a separate
            trainee account from the signup page after the drill.
          </p>
        </article>
      </section>
    </main>
    </OwnerGate>
  );
}
