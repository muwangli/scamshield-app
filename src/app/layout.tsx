import type { Metadata } from "next";
import { BottomNav } from "@/components/BottomNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScamShield — Consent-based scam awareness training",
  description:
    "Admin dashboard for consented phishing simulations with instant education and sandbox delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell sim-safe">
          {children}
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
