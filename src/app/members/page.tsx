"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Trash2, UserPlus, X } from "lucide-react";
import { Header } from "@/components/Header";
import { PageIntro } from "@/components/PageIntro";
import { initials } from "@/lib/utils";
import type { Member } from "@/lib/types";

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    consentVerified: false,
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/members");
    const data = (await res.json()) as { members: Member[] };
    setMembers(data.members);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.includes(q),
    );
  }, [members, query]);

  const consentRate = members.length
    ? Math.round(
        (members.filter((m) => m.consentVerified).length / members.length) * 100,
      )
    : 0;

  async function toggleConsent(member: Member) {
    const res = await fetch(`/api/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ consentVerified: !member.consentVerified }),
    });
    if (res.ok) await load();
  }

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not add member.");
      return;
    }
    setOpen(false);
    setForm({ name: "", email: "", phone: "", consentVerified: false });
    await load();
  }

  async function removeMember(member: Member) {
    const ok = window.confirm(
      `Remove ${member.name} (${member.email}) from the group? They won't receive future tests.`,
    );
    if (!ok) return;
    setRemovingId(member.id);
    try {
      const res = await fetch(`/api/members/${member.id}`, { method: "DELETE" });
      if (res.ok) await load();
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <main>
      <Header />
      <PageIntro
        title="Member Management"
        subtitle="Oversee employee security enrollment and consent status."
      />

      <div className="relative mb-5">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          className="field pl-10"
          placeholder="Search members..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        {filtered.map((member) => (
          <article key={member.id} className="card rise p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-primary">
                  {initials(member.name)}
                </div>
                <div>
                  <p className="font-semibold">{member.name}</p>
                  <p className="text-sm text-muted">{member.email}</p>
                  <p className="text-xs text-slate-400">{member.phone}</p>
                </div>
              </div>
              <button
                type="button"
                className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-danger"
                aria-label={`Remove ${member.name}`}
                disabled={removingId === member.id}
                onClick={() => void removeMember(member)}
                title="Remove member"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <span
                className={`text-xs font-bold uppercase tracking-wide ${
                  member.consentVerified ? "text-primary" : "text-slate-400"
                }`}
              >
                {member.consentVerified ? "Consent Verified" : "Consent Required"}
              </span>
              <button
                type="button"
                className={`toggle ${member.consentVerified ? "on" : ""}`}
                aria-pressed={member.consentVerified}
                onClick={() => void toggleConsent(member)}
              />
            </div>
          </article>
        ))}
      </div>

      <section className="card mt-5 bg-navy p-5 text-white">
        <h2 className="text-lg font-bold">Resilience Overview</h2>
        <p className="mt-1 text-sm text-slate-300">
          Global security posture based on verified member participation and consent rates.
        </p>
        <div className="mt-5 flex h-28 items-end justify-between gap-2 px-1">
          {[42, 58, 70, 55, consentRate || 35].map((h, i) => (
            <div
              key={i}
              className={`w-full rounded-t-md ${
                i === 2 ? "bg-sky-200" : "bg-primary"
              }`}
              style={{ height: `${Math.max(h, 18)}%` }}
            />
          ))}
        </div>
        <p className="mt-3 text-center text-sm text-slate-300">
          Consent rate: <span className="font-semibold text-white">{consentRate}%</span>
        </p>
      </section>

      <section className="card mt-4 p-4">
        <div className="mb-3 flex h-36 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-slate-100">
          <div className="grid grid-cols-3 gap-3 opacity-90">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-8 w-8 rounded-full border-2 border-primary/40 bg-white shadow-sm"
              />
            ))}
          </div>
        </div>
        <h3 className="text-lg font-bold">Secure Enrollment</h3>
        <p className="mt-1 text-sm text-muted">
          Automated email invitations ensure every member provides explicit consent for
          simulation training.
        </p>
      </section>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-[max(1rem,calc(50%-220px))] z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg"
        aria-label="Add member"
      >
        <UserPlus className="h-6 w-6" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <form
            onSubmit={(e) => void addMember(e)}
            className="card w-full max-w-md p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">Add Member</h3>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                className="field"
                placeholder="Full name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
              <input
                className="field"
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required
              />
              <input
                className="field"
                type="tel"
                placeholder="Phone (+15551234567)"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                required
              />
              <label className="flex items-start gap-3 rounded-xl border border-border bg-slate-50 p-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={form.consentVerified}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, consentVerified: e.target.checked }))
                  }
                />
                <span>
                  I confirm this person has explicitly opted in to receive sandboxed scam
                  simulations for training. No one without consent can be added.
                </span>
              </label>
            </div>
            {error && <p className="mt-3 text-sm text-danger">{error}</p>}
            <button type="submit" className="btn btn-primary mt-4 w-full">
              Enroll Member
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
