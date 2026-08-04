import type { Metadata } from "next";
import { Outfit, Syne } from "next/font/google";
import { BottomNav } from "@/components/BottomNav";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
});

export const metadata: Metadata = {
  title: "ScamShield — Scam awareness training",
  description:
    "Admin dashboard for phishing simulations with instant education and sandbox delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${syne.variable}`}>
      <body>
        <div className="app-shell sim-safe">
          {children}
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
