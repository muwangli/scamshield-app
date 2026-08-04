"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, LogOut, Shield } from "lucide-react";

type User = {
  id: string;
  role: string;
  name: string;
  email: string;
};

export default function TraineeHomePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data: { user: User | null }) => {
        if (!data.user || data.user.role !== "trainee") {
          router.replace("/login");
          return;
        }
        setUser(data.user);
      });
  }, [router]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
  }

  if (!user) {
    return (
      <main className="grid min-h-dvh place-items-center">
        <p className="text-sm text-muted">Loading trainee space…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-dvh max-w-[480px] px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-700 text-white">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="display text-lg font-bold">Trainee space</p>
            <p className="text-xs text-muted">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="rounded-xl border border-border bg-white p-2 text-slate-500"
          aria-label="Log out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>

      <section className="card p-5">
        <h1 className="display text-2xl font-bold">Hi, {user.name.split(" ")[0]}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          This account is for people who click training emails and practice the safety drills.
          The workspace owner uses a different login to send campaigns.
        </p>
        <div className="mt-5 rounded-2xl bg-teal-50 px-4 py-3 text-sm text-teal-900">
          Tip: next time you get a drill, slow down before tapping links — then use the lesson
          quiz to lock in the habit.
        </div>
        <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-primary">
          <BookOpen className="h-4 w-4" />
          More practice comes from your next assigned email.
        </div>
      </section>

      <p className="mt-6 text-center text-sm text-muted">
        Owner of this workspace?{" "}
        <Link href="/login" className="font-semibold text-primary">
          Owner login
        </Link>
      </p>
    </main>
  );
}
