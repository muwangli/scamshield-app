"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export function OwnerGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetch("/api/auth/me");
      const data = (await res.json()) as {
        user: { role: string } | null;
      };
      if (cancelled) return;
      if (!data.user) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      if (data.user.role === "trainee") {
        router.replace("/trainee");
        return;
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (!ready) {
    return (
      <main className="grid min-h-[50dvh] place-items-center">
        <p className="text-sm text-muted">Checking owner session…</p>
      </main>
    );
  }

  return <>{children}</>;
}
