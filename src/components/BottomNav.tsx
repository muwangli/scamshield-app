"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Home,
  Mail,
  Settings,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/members", label: "Members", icon: Users },
  { href: "/templates", label: "Scams", icon: Mail },
  { href: "/stats", label: "Stats", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();
  if (
    pathname.startsWith("/reveal") ||
    pathname.startsWith("/call") ||
    pathname.startsWith("/sim") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/trainee")
  ) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-2">
      <ul className="grid grid-cols-5 gap-1 rounded-[1.5rem] border border-white/70 bg-white/85 p-1.5 shadow-[0_16px_40px_rgba(11,31,28,0.12)] backdrop-blur-xl">
        {items.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[11px] font-semibold transition",
                  active
                    ? "bg-navy text-white shadow-sm"
                    : "text-slate-500 hover:bg-teal-50 hover:text-teal-800",
                )}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
