"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Filter,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Shield,
  X,
} from "lucide-react";
import { Header } from "@/components/Header";
import { PageIntro } from "@/components/PageIntro";
import type { Member, Template, TemplateChannel } from "@/lib/types";

const channelMeta: Record<
  TemplateChannel,
  { label: string; icon: typeof Mail }
> = {
  email: { label: "Email Template", icon: Mail },
  sms: { label: "SMS Template", icon: MessageSquare },
  call: { label: "Call Script", icon: Phone },
};

const art: Record<string, string> = {
  tpl_bank_alert: "from-slate-800 to-blue-900",
  tpl_package: "from-amber-700 to-orange-900",
  tpl_account_locked: "from-indigo-900 to-slate-900",
  tpl_urgent_sms: "from-cyan-800 to-slate-900",
  tpl_tech_call: "from-violet-900 to-slate-950",
};

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [filter, setFilter] = useState<"all" | TemplateChannel>("all");
  const [preview, setPreview] = useState<Template | null>(null);
  const [edit, setEdit] = useState<Template | null>(null);
  const [launch, setLaunch] = useState<Template | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [callLinks, setCallLinks] = useState<string[]>([]);

  const load = useCallback(async () => {
    const [tRes, mRes] = await Promise.all([
      fetch("/api/templates"),
      fetch("/api/members"),
    ]);
    const tData = (await tRes.json()) as { templates: Template[] };
    const mData = (await mRes.json()) as { members: Member[] };
    setTemplates(tData.templates);
    setMembers(mData.members);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(
    () =>
      filter === "all"
        ? templates
        : templates.filter((t) => t.channel === filter),
    [templates, filter],
  );

  const consented = members.filter((m) => m.consentVerified);

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!edit) return;
    setBusy(true);
    try {
      const res = await fetch("/api/templates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(edit),
      });
      if (res.ok) {
        setEdit(null);
        await load();
      }
    } finally {
      setBusy(false);
    }
  }

  async function sendCampaign() {
    if (!launch || selected.length === 0) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: launch.id,
          memberIds: selected,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        message?: string;
        callLinks?: string[];
        details?: string[];
      };
      if (!res.ok) {
        const detail =
          data.details?.length ? ` ${data.details.join(" | ")}` : "";
        setMessage(`${data.error ?? "Could not launch campaign."}${detail}`);
        return;
      }
      setMessage(data.message ?? "Campaign launched.");
      setCallLinks(data.callLinks ?? []);
      setLaunch(null);
      setSelected([]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <Header />
      <PageIntro
        title="Template Library"
        subtitle="Select a simulation template to deploy in your next training campaign. High-fidelity replicas of common social engineering tactics."
      />

      <div className="mb-5 flex gap-2">
        <button
          type="button"
          className="btn btn-ghost flex-1"
          onClick={() =>
            setFilter((f) =>
              f === "all" ? "email" : f === "email" ? "sms" : f === "sms" ? "call" : "all",
            )
          }
        >
          <Filter className="h-4 w-4" />
          Filter: {filter === "all" ? "All" : channelMeta[filter].label}
        </button>
        <button
          type="button"
          className="btn btn-primary flex-1"
          onClick={() => setEdit(templates[0] ?? null)}
        >
          <Plus className="h-4 w-4" />
          Custom Template
        </button>
      </div>

      {message && (
        <div className="mb-4 rounded-xl bg-blue-50 px-3 py-3 text-sm text-primary">
          <p>{message}</p>
          {callLinks.length > 0 && (
            <ul className="mt-2 space-y-1">
              {callLinks.map((href) => (
                <li key={href}>
                  <a
                    href={href}
                    className="font-semibold underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open TRAINING call demo
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="space-y-4">
        {visible.map((template) => {
          const meta = channelMeta[template.channel];
          const Icon = meta.icon;
          return (
            <article key={template.id} className="card rise overflow-hidden">
              <div
                className={`relative h-40 bg-gradient-to-br ${
                  art[template.id] ?? "from-slate-700 to-slate-900"
                }`}
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(255,255,255,0.18),transparent_45%)]" />
                <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-1 text-xs font-bold text-amber-950">
                  {Array.from({ length: template.difficulty }).map((_, i) => (
                    <Shield key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                  <span className="ml-1">{template.difficulty} Shields</span>
                </div>
                <div className="absolute bottom-3 left-3 rounded-lg bg-white/15 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur">
                  <span className="inline-flex items-center gap-1">
                    <Icon className="h-3.5 w-3.5" />
                    {meta.label}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold">{template.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {template.description}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setPreview(template)}
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setLaunch(template);
                      setSelected(consented.map((m) => m.id));
                      setMessage(null);
                    }}
                  >
                    Use in Campaign
                  </button>
                </div>
                <button
                  type="button"
                  className="mt-2 w-full text-center text-sm font-semibold text-primary"
                  onClick={() => setEdit(template)}
                >
                  Edit template
                </button>
              </div>
            </article>
          );
        })}

        <article className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 px-4 py-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-primary">
            <Shield className="h-6 w-6" />
          </div>
          <h3 className="font-bold">Create New Template</h3>
          <p className="mt-1 text-sm text-muted">
            Design a custom simulation from scratch
          </p>
        </article>
      </div>

      {preview && (
        <Modal title="Template Preview" onClose={() => setPreview(null)}>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            {channelMeta[preview.channel].label}
          </p>

          {preview.channel === "email" && (
            <div className="mt-3 overflow-hidden rounded-xl border border-border">
              <div className="border-b border-border bg-slate-50 px-3 py-2 text-xs text-slate-600">
                <div>
                  <span className="text-slate-400">From:</span>{" "}
                  {preview.id.includes("bank")
                    ? "Apex National Alerts"
                    : preview.id.includes("package")
                      ? "SwiftParcel Delivery"
                      : "IT Security Desk"}
                </div>
                {preview.subject && (
                  <div className="mt-1 font-semibold text-slate-900">
                    {preview.subject.replace(/^\[TRAINING\]\s*/i, "")}
                  </div>
                )}
              </div>
              <pre className="whitespace-pre-wrap bg-white p-3 text-sm leading-relaxed text-slate-700">
                {preview.body}
              </pre>
            </div>
          )}

          {preview.channel === "sms" && (
            <div className="mt-3 rounded-[1.5rem] bg-slate-100 p-4">
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-[#1d4ed8] px-3 py-2 text-sm text-white">
                {preview.body.replaceAll("{{TRACKING_LINK}}", "https://…/sim/…")}
              </div>
              <p className="mt-2 text-center text-[11px] text-slate-400">
                iMessage-style preview · fictional CEO smishing
              </p>
            </div>
          )}

          {preview.channel === "call" && (
            <div className="mt-3 rounded-2xl bg-slate-950 px-4 py-6 text-center text-white">
              <p className="text-xs text-slate-400">Incoming call</p>
              <p className="mt-2 text-xl font-semibold">Device Security</p>
              <p className="mt-1 font-mono text-xs text-slate-500">+1 (800) 554-0199</p>
              <p className="mt-4 text-left text-xs leading-relaxed text-slate-300">
                {preview.body}
              </p>
            </div>
          )}

          {preview.scriptNotes && (
            <p className="mt-3 text-sm text-muted">{preview.scriptNotes}</p>
          )}
          <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-muted">
            High-fidelity sim using fictional brands only. Links open a bait page, then the
            safety lesson — no real payments or credentials stored.
          </p>
          {preview.channel === "call" && (
            <button
              type="button"
              className="btn btn-primary mt-3 w-full"
              onClick={() => {
                setPreview(null);
                setLaunch(preview);
                setSelected(consented.map((m) => m.id));
                setMessage(null);
                setCallLinks([]);
              }}
            >
              Launch realistic call demo
            </button>
          )}
        </Modal>
      )}

      {edit && (
        <Modal title="Edit Template" onClose={() => setEdit(null)}>
          <form onSubmit={(e) => void saveEdit(e)} className="space-y-3">
            <input
              className="field"
              value={edit.title}
              onChange={(e) => setEdit({ ...edit, title: e.target.value })}
            />
            <textarea
              className="field min-h-20"
              value={edit.description}
              onChange={(e) => setEdit({ ...edit, description: e.target.value })}
            />
            {edit.channel === "email" && (
              <input
                className="field"
                value={edit.subject ?? ""}
                onChange={(e) => setEdit({ ...edit, subject: e.target.value })}
                placeholder="Subject"
              />
            )}
            <textarea
              className="field min-h-40 font-mono text-sm"
              value={edit.body}
              onChange={(e) => setEdit({ ...edit, body: e.target.value })}
            />
            <p className="text-xs text-muted">
              Use {"{{TRACKING_LINK}}"} where the education page URL should appear.
            </p>
            <button type="submit" className="btn btn-primary w-full" disabled={busy}>
              Save changes
            </button>
          </form>
        </Modal>
      )}

      {launch && (
        <Modal title="Use in Campaign" onClose={() => setLaunch(null)}>
          <p className="text-sm text-muted">
            Deploy <span className="font-semibold text-slate-900">{launch.title}</span> to
            consented members only.
          </p>
          <div className="mt-4 max-h-64 space-y-2 overflow-auto">
            {consented.length === 0 && (
              <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                No consented members available. Enable consent on the Members page first.
              </p>
            )}
            {consented.map((member) => {
              const checked = selected.includes(member.id);
              return (
                <label
                  key={member.id}
                  className="flex items-center gap-3 rounded-xl border border-border p-3"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setSelected((ids) =>
                        checked
                          ? ids.filter((id) => id !== member.id)
                          : [...ids, member.id],
                      )
                    }
                  />
                  <span>
                    <span className="block font-semibold">{member.name}</span>
                    <span className="text-xs text-muted">{member.email}</span>
                  </span>
                </label>
              );
            })}
          </div>
          {message && <p className="mt-3 text-sm text-danger">{message}</p>}
          <button
            type="button"
            className="btn btn-primary mt-4 w-full"
            disabled={busy || selected.length === 0}
            onClick={() => void sendCampaign()}
          >
            {busy
              ? "Sending…"
              : launch.channel === "email"
                ? "Send emails"
                : launch.channel === "sms"
                  ? "Send texts"
                  : "Start call demos"}
          </button>
        </Modal>
      )}
    </main>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="card max-h-[85dvh] w-full max-w-md overflow-auto p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
