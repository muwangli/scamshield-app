"use client";

import { useRouter } from "next/navigation";
import { Bell, LogOut, Shield } from "lucide-react";

export function Header() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
  }

  return (
    <header className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-teal-500 text-white shadow-[0_10px_24px_rgba(15,118,110,0.35)]">
          <Shield className="h-5 w-5" strokeWidth={2.25} />
          <span className="pulse-dot absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-[#eef3f1]" />
        </div>
        <div>
          <p className="display text-xl font-bold leading-none">ScamShield</p>
          <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            Owner desk
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-white/80 text-slate-600 shadow-sm backdrop-blur"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => void logout()}
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-white/80 text-slate-600 shadow-sm backdrop-blur"
          aria-label="Log out"
          title="Owner logout"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
