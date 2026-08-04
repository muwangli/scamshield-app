"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Link2,
  ScanSearch,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { trainModuleFor, type TrainChoice, type TrainModule } from "@/lib/training";
import type { Member, RedFlag, Template } from "@/lib/types";

type Payload = {
  delivery: { status: string; trackToken: string };
  template?: Template;
  member?: Member;
};

type Step = "intro" | "flags" | "quiz" | "done";

const iconFor = (category: string) => {
  if (category.includes("HOOK")) return Bell;
  if (category.includes("DESTINATION")) return Link2;
  return ScanSearch;
};

export default function RevealPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("intro");
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<TrainChoice | null>(null);
  const [score, setScore] = useState(0);
  const [missedAny, setMissedAny] = useState(false);
  const missedRef = useRef(false);

  useEffect(() => {
    if (!params.token) return;
    void (async () => {
      let res = await fetch(`/api/track/${params.token}`);
      let json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "This training link is invalid.");
        return;
      }
      const status = (json as Payload).delivery?.status;
      if (status === "sent" || status === "queued") {
        res = await fetch(`/api/track/${params.token}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "click" }),
        });
        json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "This training link is invalid.");
          return;
        }
      }
      setData(json as Payload);
    })();
  }, [params.token]);

  async function finishTraining(hadMiss: boolean) {
    if (!params.token) return;
    // Clickers never go to the owner dashboard — only signup or a trainee "done" step.
    if (hadMiss || missedRef.current) {
      router.replace(`/signup?token=${encodeURIComponent(params.token)}`);
      return;
    }
    await fetch(`/api/track/${params.token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "pass" }),
    });
    setStep("done");
  }

  if (error) {
    return (
      <main className="mx-auto min-h-dvh max-w-[480px] bg-slate-50 px-4 py-10">
        <div className="card p-6 text-center">
          <h1 className="text-xl font-bold">Link not found</h1>
          <p className="mt-2 text-sm text-muted">{error}</p>
        </div>
      </main>
    );
  }

  if (!data?.template) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-[480px] items-center justify-center bg-slate-50">
        <p className="text-sm text-muted">Loading your safety lesson…</p>
      </main>
    );
  }

  const module = trainModuleFor(data.template);
  const flags: RedFlag[] = data.template.redFlags ?? [];
  const firstName = data.member?.name?.split(" ")[0] || "there";
  const question = module.questions[qIndex];
  const totalQ = module.questions.length;

  return (
    <main className="-mx-4 -mt-4 min-h-dvh bg-slate-100 pb-10">
      <section className="bg-primary px-5 pb-10 pt-12 text-center text-white">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-4 ring-white/20">
          <ShieldCheck className="h-9 w-9" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          {step === "done" ? "Training complete" : "This was a Safety Test"}
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-blue-100">
          {step === "done"
            ? `Nice work, ${firstName}. You finished the ${module.headline} lesson.`
            : "Don’t worry—this wasn’t a real threat. Let’s turn that click into a quick lesson."}
        </p>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-100/90">
          {step === "intro" && "Step 1 of 3 · Reveal"}
          {step === "flags" && "Step 2 of 3 · Red flags"}
          {step === "quiz" && `Step 3 of 3 · Drill ${qIndex + 1}/${totalQ}`}
          {step === "done" && "Lesson finished"}
        </p>
      </section>

      <div className="space-y-4 px-4 -mt-5">
        {step === "intro" && (
          <>
            <article className="card rise p-4">
              <h2 className="font-bold">You clicked a simulated phishing link.</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {data.member
                  ? `${data.member.name}, this was part of your consented ScamShield training.`
                  : "This was part of an internal training program."}{" "}
                No passwords or personal data were collected.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{module.lesson}</p>
            </article>
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() => setStep("flags")}
            >
              Show me what I missed
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}

        {step === "flags" && (
          <>
            <div className="rise pt-1">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
                Recognizing the attack
              </p>
              <h2 className="mt-1 text-2xl font-bold">Red flags in this message</h2>
            </div>
            {flags.map((flag, index) => {
              const Icon = iconFor(flag.category);
              return (
                <article
                  key={flag.title}
                  className={`card p-4 rise rise-delay-${Math.min(index + 1, 3)}`}
                >
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">
                    <Icon className="h-4 w-4" />
                    {flag.category}
                  </div>
                  <h3 className="text-lg font-bold">{flag.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{flag.body}</p>
                  <p className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-warn">
                    <ShieldCheck className="h-4 w-4" />
                    {flag.risk}
                  </p>
                </article>
              );
            })}
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() => {
                setQIndex(0);
                setPicked(null);
                setScore(0);
                setMissedAny(false);
                missedRef.current = false;
                setStep("quiz");
              }}
            >
              Start the 2-question drill
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}

        {step === "quiz" && question && (
          <QuizCard
            module={module}
            prompt={question.prompt}
            choices={question.choices}
            picked={picked}
            onPick={(choice) => {
              if (picked) return;
              setPicked(choice);
              if (choice.correct) {
                setScore((s) => s + 1);
              } else {
                missedRef.current = true;
                setMissedAny(true);
              }
            }}
            onNext={() => {
              const hadMiss =
                missedRef.current || missedAny || (picked ? !picked.correct : false);
              if (qIndex + 1 < totalQ) {
                setQIndex((i) => i + 1);
                setPicked(null);
                return;
              }
              void finishTraining(hadMiss);
            }}
            isLast={qIndex + 1 >= totalQ}
            lastLabel={
              missedRef.current || missedAny || (picked ? !picked.correct : false)
                ? "Continue to signup"
                : "Finish training"
            }
          />
        )}

        {step === "done" && (
          <>
            <article className="card p-5 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
              <h2 className="mt-3 text-2xl font-bold">You’re getting sharper</h2>
              <p className="mt-2 text-sm text-muted">
                Score: {score}/{totalQ}. Keep using this habit: pause, verify, then navigate
                yourself.
              </p>
              <p className="mt-4 rounded-xl bg-teal-50 px-4 py-3 text-left text-sm text-slate-700">
                <span className="font-semibold text-primary">Takeaway: </span>
                {module.tip}
              </p>
              <p className="mt-3 text-xs text-muted">
                This is your training result — not the owner workspace.
              </p>
            </article>
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() =>
                router.replace(
                  `/signup?token=${encodeURIComponent(params.token)}&result=pass`,
                )
              }
            >
              Create trainee account
              <ArrowRight className="h-4 w-4" />
            </button>
            <p className="text-center text-xs text-muted">
              Owner dashboard is only for the person who sends drills — not for clickers.
            </p>
          </>
        )}
      </div>
    </main>
  );
}

function QuizCard({
  module,
  prompt,
  choices,
  picked,
  onPick,
  onNext,
  isLast,
  lastLabel,
}: {
  module: TrainModule;
  prompt: string;
  choices: TrainChoice[];
  picked: TrainChoice | null;
  onPick: (choice: TrainChoice) => void;
  onNext: () => void;
  isLast: boolean;
  lastLabel: string;
}) {
  return (
    <article className="card space-y-4 p-4">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
        {module.headline}
      </p>
      <h2 className="text-xl font-bold leading-snug">{prompt}</h2>
      <div className="space-y-2">
        {choices.map((choice) => {
          const selected = picked?.id === choice.id;
          const showCorrect = Boolean(picked) && choice.correct;
          const showWrong = selected && !choice.correct;
          return (
            <button
              key={choice.id}
              type="button"
              disabled={Boolean(picked)}
              onClick={() => onPick(choice)}
              className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
                showCorrect
                  ? "border-success bg-green-50 text-slate-900"
                  : showWrong
                    ? "border-danger bg-red-50 text-slate-900"
                    : "border-border bg-white text-slate-800 hover:border-primary/40"
              }`}
            >
              <span className="flex items-start gap-2">
                {showCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                ) : showWrong ? (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                ) : (
                  <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full border border-slate-300" />
                )}
                {choice.label}
              </span>
            </button>
          );
        })}
      </div>
      {picked && (
        <div
          className={`rounded-xl px-4 py-3 text-sm ${
            picked.correct ? "bg-green-50 text-slate-800" : "bg-amber-50 text-slate-800"
          }`}
        >
          <p className="font-semibold">{picked.correct ? "Correct" : "Not quite"}</p>
          <p className="mt-1 leading-relaxed text-muted">{picked.explain}</p>
          <button type="button" className="btn btn-primary mt-4 w-full" onClick={onNext}>
            {isLast ? lastLabel : "Next question"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </article>
  );
}
