import {
  Building2,
  Mail,
  MessageSquare,
  Package,
  Phone,
  ShieldAlert,
} from "lucide-react";
import { landingKindFor } from "@/lib/sim-content";
import type { Template } from "@/lib/types";

/** Mini “what this scam looks like” preview for template cards. */
export function ScamPreviewArt({ template }: { template: Template }) {
  const kind = landingKindFor(template);

  if (template.channel === "call" || template.id.includes("tech_call")) {
    return (
      <div className="relative h-44 overflow-hidden bg-gradient-to-b from-[#102a28] to-[#0b1f1c]">
        <div className="absolute inset-0 opacity-40 [background:radial-gradient(circle_at_50%_20%,rgba(45,212,191,0.35),transparent_45%)]" />
        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center text-white">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-teal-400/20 ring-2 ring-teal-300/40">
            <Phone className="h-6 w-6 text-teal-100" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-teal-200/80">
            Incoming call
          </p>
          <p className="mt-1 text-lg font-semibold">Device Security</p>
          <p className="mt-1 font-mono text-[11px] text-teal-100/60">+1 (800) 554-0199</p>
          <div className="mt-4 flex gap-3">
            <span className="rounded-full bg-red-500/90 px-4 py-1.5 text-xs font-semibold">
              Decline
            </span>
            <span className="rounded-full bg-emerald-500/90 px-4 py-1.5 text-xs font-semibold">
              Accept
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "sms") {
    return (
      <div className="relative h-44 overflow-hidden bg-[#dce8e3] px-4 py-4">
        <div className="mx-auto max-w-[220px]">
          <div className="mb-2 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Messages
          </div>
          <div className="rounded-2xl rounded-bl-md bg-white px-3 py-2 text-[11px] leading-snug text-slate-700 shadow-sm">
            {template.body.slice(0, 96)}
            {template.body.length > 96 ? "…" : ""}
          </div>
          <div className="mt-2 ml-auto max-w-[70%] rounded-2xl rounded-br-md bg-teal-700 px-3 py-2 text-[11px] text-white shadow-sm">
            Open shared file →
          </div>
          <MessageSquare className="absolute bottom-3 right-3 h-8 w-8 text-teal-800/20" />
        </div>
      </div>
    );
  }

  if (kind === "bank") {
    return (
      <div className="relative h-44 overflow-hidden bg-[#e8eef5]">
        <div className="absolute inset-x-3 top-3 rounded-xl bg-white shadow-md ring-1 ring-slate-200/80">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
            <Building2 className="h-3.5 w-3.5 text-slate-700" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-semibold text-slate-800">
                Apex National Alerts
              </p>
              <p className="truncate text-[9px] text-slate-400">
                {template.subject?.replace(/^\[TRAINING\]\s*/i, "") ?? "Security notice"}
              </p>
            </div>
            <Mail className="h-3.5 w-3.5 text-slate-300" />
          </div>
          <div className="space-y-2 px-3 py-3">
            <p className="text-[11px] font-semibold text-slate-900">Unusual sign-in spotted</p>
            <p className="text-[10px] leading-relaxed text-slate-500">
              We noticed a new device. Secure your account to keep access.
            </p>
            <div className="rounded-lg bg-slate-900 px-3 py-2 text-center text-[10px] font-semibold text-white">
              Review activity
            </div>
          </div>
        </div>
        <div className="absolute bottom-2 left-3 rounded-full bg-white/90 px-2 py-1 text-[9px] font-semibold text-teal-800 shadow-sm">
          Inbox preview
        </div>
      </div>
    );
  }

  if (kind === "package") {
    return (
      <div className="relative h-44 overflow-hidden bg-[#f3eee6]">
        <div className="absolute inset-x-3 top-3 rounded-xl bg-white shadow-md ring-1 ring-amber-100">
          <div className="flex items-center gap-2 bg-slate-900 px-3 py-2 text-white">
            <Package className="h-3.5 w-3.5 text-amber-300" />
            <p className="text-[10px] font-semibold">SwiftParcel · Delivery update</p>
          </div>
          <div className="space-y-2 px-3 py-3">
            <p className="text-[11px] font-semibold text-slate-900">
              Address confirmation needed
            </p>
            <div className="rounded-lg border border-dashed border-amber-200 bg-amber-50 px-2 py-1.5 text-[10px] text-amber-900">
              Tracking SP94829173 · fee may apply
            </div>
            <div className="rounded-lg bg-amber-700 px-3 py-2 text-center text-[10px] font-semibold text-white">
              Confirm delivery
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "it") {
    return (
      <div className="relative h-44 overflow-hidden bg-[#e7eef8]">
        <div className="absolute inset-x-3 top-3 rounded-xl bg-white shadow-md ring-1 ring-slate-200">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
            <ShieldAlert className="h-3.5 w-3.5 text-sky-700" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-semibold text-slate-800">
                IT Security Desk
              </p>
              <p className="truncate text-[9px] text-slate-400">
                {template.subject?.replace(/^\[TRAINING\]\s*/i, "") ?? "Sign-in paused"}
              </p>
            </div>
          </div>
          <div className="space-y-2 px-3 py-3">
            <p className="text-[11px] font-semibold text-slate-900">Verify it&apos;s you</p>
            <p className="text-[10px] leading-relaxed text-slate-500">
              We paused sign-in after a few unsuccessful attempts.
            </p>
            <div className="rounded-lg bg-sky-600 px-3 py-2 text-center text-[10px] font-semibold text-white">
              Continue with email
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-44 overflow-hidden bg-gradient-to-br from-teal-900 to-slate-900 px-4 py-5 text-white">
      <p className="text-[10px] uppercase tracking-[0.16em] text-teal-200/80">Account notice</p>
      <p className="mt-2 text-sm font-semibold">Action needed on your account</p>
      <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-teal-50/80">
        {template.body.slice(0, 120)}
      </p>
      <div className="mt-4 inline-flex rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-teal-900">
        Open secure page
      </div>
    </div>
  );
}
