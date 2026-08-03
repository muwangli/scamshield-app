"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { PageIntro } from "@/components/PageIntro";

type Status = {
  configured: boolean;
  provider?: string;
  from: string | null;
  hint: string;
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
    <main>
      <Header />
      <PageIntro
        title="Settings"
        subtitle="Real email, SMS, and AI voice calls — plus consent guardrails."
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
          <p className="mt-1 text-sm text-muted">
            Configure Resend, SendGrid, or SMTP in <code>.env.local</code>. Outbound emails
            use normal subjects and inbox-friendly HTML. For fewer Spam-folder hits, set{" "}
            <code>APP_URL</code> to a public HTTPS URL (not localhost) and keep using a valid
            Gmail App Password.
          </p>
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
              <li className="text-muted">{email.hint}</li>
            </ul>
          )}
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
            Without Twilio, call templates use an <strong>in-app TRAINING demo</strong> with
            a synthetic browser voice — clearly labeled, no spoofing. With Twilio configured,
            the same script can dial a real consented number via Amazon Polly TTS.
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
          <p className="mt-3 text-xs text-muted">
            Add members with phones like <code>+15551234567</code>. Trial Twilio accounts
            can only call numbers you verify in the Twilio console. For keypress scoring
            from localhost, set <code>TWILIO_WEBHOOK_BASE</code> to an ngrok URL.
          </p>
        </article>

        <article className="card p-4">
          <h2 className="font-bold">Consent guardrails</h2>
          <p className="mt-1 text-sm text-muted">
            Members cannot be enrolled without explicit consent. Campaigns reject any
            recipient whose consent toggle is off.
          </p>
        </article>
        <article className="card p-4">
          <h2 className="font-bold">Data policy</h2>
          <p className="mt-1 text-sm text-muted">
            ScamShield never stores SSNs, bank info, or other sensitive bait. Failure is
            recorded when someone clicks, replies, or presses “continue” on a call.
          </p>
        </article>
      </section>
    </main>
  );
}
