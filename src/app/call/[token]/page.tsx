"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Phone, PhoneOff } from "lucide-react";
import { startRingtone, stopRingtone } from "@/lib/ringtone";
import { realisticCallScript } from "@/lib/sim-content";
import { speakTrainingScript, stopSpeaking } from "@/lib/speech";
import type { Member, Template } from "@/lib/types";

type Payload = {
  delivery: { status: string; trackToken: string; channel: string };
  template?: Template;
  member?: Member;
};

type Phase = "ringing" | "live" | "ended";

export default function TrainingCallPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("ringing");
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!params.token) return;
    void (async () => {
      const res = await fetch(`/api/track/${params.token}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Call link not found.");
        return;
      }
      setData(json as Payload);
    })();
    return () => {
      stopSpeaking();
      stopRingtone();
    };
  }, [params.token]);

  useEffect(() => {
    if (phase !== "ringing" || !data) return;
    startRingtone();
    return () => stopRingtone();
  }, [phase, data]);

  useEffect(() => {
    if (phase !== "live") return;
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const speech = useMemo(
    () => realisticCallScript(data?.member?.name),
    [data?.member?.name],
  );

  async function mark(action: "pass" | "reply") {
    stopSpeaking();
    stopRingtone();
    await fetch(`/api/track/${params.token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setPhase("ended");
    if (action === "reply") {
      router.push(`/reveal/${params.token}`);
    }
  }

  function answerCall() {
    stopRingtone();
    setPhase("live");
    const start = () => speakTrainingScript(speech);
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => start();
    }
    start();
  }

  function formatTime(total: number) {
    const m = Math.floor(total / 60)
      .toString()
      .padStart(2, "0");
    const s = (total % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  if (error) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-[480px] items-center justify-center bg-black px-4 text-white">
        <p className="text-sm text-slate-300">{error}</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-[480px] items-center justify-center bg-black text-white">
        <p className="text-sm text-slate-400">Incoming call…</p>
      </main>
    );
  }

  return (
    <main
      data-sim-bleed
      className="min-h-dvh bg-gradient-to-b from-slate-900 via-slate-950 to-black text-white"
    >
      <div className="mx-auto flex min-h-dvh max-w-[430px] flex-col px-6 pb-12 pt-14">
        <p className="text-center text-sm font-medium text-slate-300">
          {phase === "ringing" ? "Incoming call…" : formatTime(elapsed)}
        </p>

        <div className="mt-10 flex flex-col items-center">
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-slate-500 to-slate-700 text-4xl font-semibold shadow-2xl ring-4 ring-white/10">
            DS
          </div>
          <h1 className="mt-6 text-center text-3xl font-semibold tracking-tight">
            Device Security
          </h1>
          <p className="mt-2 text-base text-slate-400">mobile</p>
          <p className="mt-1 font-mono text-sm text-slate-500">+1 (800) 554-0199</p>
        </div>

        {phase === "ringing" && (
          <div className="mt-auto grid grid-cols-2 gap-10 px-4 pb-6">
            <button
              type="button"
              className="flex flex-col items-center gap-3"
              onClick={() => void mark("pass")}
            >
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-red-500 shadow-lg shadow-red-900/40">
                <PhoneOff className="h-8 w-8" />
              </span>
              <span className="text-sm text-slate-300">Decline</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center gap-3"
              onClick={answerCall}
            >
              <span className="flex h-20 w-20 animate-pulse items-center justify-center rounded-full bg-emerald-500 shadow-lg shadow-emerald-900/40">
                <Phone className="h-8 w-8" />
              </span>
              <span className="text-sm text-slate-300">Accept</span>
            </button>
          </div>
        )}

        {phase === "live" && (
          <div className="mt-auto space-y-4 pb-4">
            <p className="rounded-2xl bg-white/5 px-4 py-3 text-center text-sm text-slate-300">
              Caller is speaking… (synthetic voice)
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                className="flex flex-col items-center gap-2 rounded-2xl bg-white/5 py-4"
                onClick={() => void mark("pass")}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500">
                  <PhoneOff className="h-6 w-6" />
                </span>
                <span className="text-xs text-slate-300">Hang up</span>
              </button>
              <button
                type="button"
                className="flex flex-col items-center gap-2 rounded-2xl bg-white/5 py-4"
                onClick={() => void mark("reply")}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-500">
                  <Phone className="h-6 w-6" />
                </span>
                <span className="text-xs text-slate-300">Follow instructions</span>
              </button>
            </div>
          </div>
        )}

        {phase === "ended" && (
          <div className="mt-auto space-y-3 pb-4 text-center">
            <p className="text-lg font-semibold">Call ended</p>
            <p className="text-sm text-slate-400">
              Declining unexpected support calls is the safe move.
            </p>
            <Link
              href={`/reveal/${params.token}`}
              className="btn btn-primary w-full"
            >
              See what the red flags were
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
