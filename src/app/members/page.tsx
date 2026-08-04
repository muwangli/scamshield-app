"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Trash2, UserPlus, X } from "lucide-react";
import { Header } from "@/components/Header";
import { OwnerGate } from "@/components/OwnerGate";
import { PageIntro } from "@/components/PageIntro";
import { initials } from "@/lib/utils";
import type { Member } from "@/lib/types";

const FILLER_SUGGESTIONS = [
  { name: "Ava Morgan", role: "Finance ops", note: "Suggested for invoice drills" },
  { name: "Leo Park", role: "Support desk", note: "Good fit for IT lockout sims" },
  { name: "Nina Brooks", role: "Warehouse", note: "Suggested for parcel scams" },
];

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
    <OwnerGate>
    <main>
      <Header />
      <PageIntro
        title="Members"
        subtitle="People in your training group and who can receive drills."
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
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-sm font-bold text-teal-900">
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
                className="rounded-xl p-2 text-slate-400 hover:bg-orange-50 hover:text-danger"
                aria-label={`Remove ${member.name}`}
                disabled={removingId === member.id}
                onClick={() => void removeMember(member)}
                title="Remove member"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border/80 pt-3">
              <span
                className={`text-xs font-bold uppercase tracking-wide ${
                  member.consentVerified ? "text-primary" : "text-slate-400"
                }`}
              >
                {member.consentVerified ? "Ready for drills" : "Opt-in needed"}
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

      <section className="mt-7">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="display text-xl font-bold">Suggested adds</h2>
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Filler
          </span>
        </div>
        <div className="space-y-2">
          {FILLER_SUGGESTIONS.map((person, i) => (
            <article
              key={person.name}
              className={`card flex items-center justify-between gap-3 p-4 rise rise-delay-${Math.min(i + 1, 3)}`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-xs font-bold text-teal-800 shadow-sm">
                  {initials(person.name)}
                </div>
                <div>
                  <p className="text-sm font-semibold">{person.name}</p>
                  <p className="text-xs text-muted">
                    {person.role} · {person.note}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800"
                onClick={() => {
                  setForm({
                    name: person.name,
                    email: `${person.name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
                    phone: "+15555550100",
                    consentVerified: true,
                  });
                  setOpen(true);
                }}
              >
                Add
              </button>
            </article>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-[max(1rem,calc(50%-220px))] z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-teal-500 text-white shadow-[0_14px_30px_rgba(15,118,110,0.35)]"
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
              <h3 className="display text-lg font-bold">Add member</h3>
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
              <label className="flex items-start gap-3 rounded-2xl border border-border bg-white/70 p-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={form.consentVerified}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, consentVerified: e.target.checked }))
                  }
                />
                <span>
                  This person opted in to receive sandboxed scam simulations for training.
                </span>
              </label>
            </div>
            {error && <p className="mt-3 text-sm text-danger">{error}</p>}
            <button type="submit" className="btn btn-primary mt-4 w-full">
              Add member
            </button>
          </form>
        </div>
      )}
    </main>
    </OwnerGate>
  );
}
