import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { Button, ButtonLink, Card, PageShell } from "@/components/ui";
import { getSession, type Session } from "@/lib/store";
import { features } from "@/features";
import { EvaluatingAnswers } from "./EvaluatingAnswers";
import { tryNewSet } from "./actions";

export const metadata: Metadata = { title: "How did I do" };

// Screen 4 of 4: how each answer went, an overall summary, and what to
// practice next.
export default function ResultsPage({ params }: PageProps<"/sessions/[id]/results">) {
  return (
    <Suspense
      fallback={
        <PageShell step={4} stepLabel="How did I do">
          <p className="text-ink-muted">Loading…</p>
        </PageShell>
      }
    >
      {params.then(({ id }) => <Results id={id} />)}
    </Suspense>
  );
}

/** The learner's answer, readable: "B. 70" for MC, "I knew it" for flashcards. */
function learnerAnswer(q: (Session["practice"]["questions"])[number], raw: string | undefined): string {
  const answer = raw?.trim() ?? "";
  if (!answer) return "(no answer)";
  if (q.type === "multiple_choice" && q.choices?.[answer]) return `${answer}. ${q.choices[answer]}`;
  if (q.type === "flashcard") return answer === "knew" ? "I knew it" : answer === "not_yet" ? "Not yet" : answer;
  return answer;
}

async function Results({ id }: { id: string }) {
  const session = await getSession(id);
  if (!session) notFound();
  if (session.practice.status !== "ready") redirect(`/sessions/${id}/practice`);
  const { results } = session;
  const ready = results.status === "ready";
  const questions = [...session.practice.questions].sort((a, b) => a.position - b.position);
  const byId = new Map(results.items.map((i) => [i.question_id, i]));
  const resultsFeatures = features.filter((f) => f.Results);

  const right = questions.filter((q) => byId.get(q.id)?.result === "right").length;
  const total = questions.length || 1;
  const stars = Math.round((right / total) * 5);
  let streak = 0;
  let run = 0;
  for (const q of questions) {
    run = byId.get(q.id)?.result === "right" ? run + 1 : 0;
    streak = Math.max(streak, run);
  }
  const short = (text: string) => text.replace(/\s*[🍕⚽]+\s*$/u, "").replace(/\?$/, "?");

  return (
    <PageShell step={4} stepLabel="How did I do">
      <Link href="/" className="mb-4 inline-block text-sm font-bold text-brand-ink">
        ← Back
      </Link>
      {!ready ? (
        <EvaluatingAnswers sessionId={id} status={results.status} error={results.error} />
      ) : (
        <div className="mx-auto grid max-w-xl gap-5">
          <div className="grid justify-items-center gap-3 text-center" data-step="results-summary">
            <span aria-hidden className="text-6xl">🏆</span>
            <h1 className="font-display text-3xl tracking-tight">Full Time! ⚽</h1>
            <p className="rounded-card bg-accent px-8 py-4 font-display text-2xl font-extrabold text-accent-ink shadow-card">
              ⭐ Final Score: {right * 10} / {total * 10}
            </p>
            <p className="text-3xl tracking-widest text-accent" aria-label={`${stars} out of 5 stars`}>
              {"★".repeat(stars)}
              <span className="text-line">{"☆".repeat(5 - stars)}</span>
            </p>
            {streak >= 2 && (
              <p className="rounded-full bg-warning-soft px-4 py-1 text-sm font-bold text-warning">
                🔥 {streak}-goal streak! Keep it up!
              </p>
            )}
            {results.summary && <p className="text-ink">{results.summary}</p>}
          </div>

          {resultsFeatures.map((f) => (f.Results ? <f.Results key={f.id} session={session} /> : null))}

          <Card title="Your Kicks ⚽">
            <ul className="grid gap-2">
              {questions.map((q) => {
                const item = byId.get(q.id);
                const ok = item?.result === "right";
                const answer = q.type === "multiple_choice" && q.choices ? q.choices[q.answer] : q.answer;
                return (
                  <li
                    key={q.id}
                    className={`rounded-control px-3 py-2 text-sm font-bold ${ok ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}
                  >
                    {ok ? "✅" : "❌"} Q{q.position}: {short(q.prompt)} — {ok ? "Goal! ⚽" : `Missed (answer: ${answer})`}
                    {!ok && (
                      <span className="mt-1 block font-normal text-ink">
                        You kicked: {learnerAnswer(q, item?.learner_answer)}. {q.explanation}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>

          {results.next_steps.length > 0 && (
            <div className="rounded-card border border-line bg-success-soft p-5">
              <p className="font-display text-lg font-extrabold text-brand-ink">🎯 Practice Next:</p>
              <p className="mt-1 text-ink">{results.next_steps[0]}</p>
              <p className="mt-2 font-bold text-brand-ink">You&apos;re SO close to mastering this! 🌟</p>
              {results.next_steps.slice(1).map((s) => (
                <p key={s} className="mt-2 border-t border-line pt-2 text-sm text-ink-muted">
                  💡 Tip: {s}
                </p>
              ))}
            </div>
          )}

          <form action={tryNewSet.bind(null, id)}>
            <Button type="submit" size="lg" className="h-14 w-full text-lg">
              ⚽ Practice Again!
            </Button>
          </form>
          <ButtonLink href="/sessions/new" variant="quiet" className="justify-self-center">
            Load a new playbook
          </ButtonLink>
        </div>
      )}
    </PageShell>
  );
}
