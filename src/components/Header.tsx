import { Bell, Shield } from "lucide-react";

export function Header() {
  return (
    <header className="mb-5 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
          <Shield className="h-5 w-5" strokeWidth={2.25} />
        </div>
        <span className="text-lg font-bold tracking-tight">ScamShield</span>
      </div>
      <button
        type="button"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-slate-600"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
      </button>
    </header>
  );
}
