import type { Metadata } from "next";
import { Suspense } from "react";
import { Button, Card, PageShell, TextField } from "@/components/ui";
import { mission } from "@mission";
import { getProfile } from "@/lib/store";
import { saveOnboarding } from "./actions";

export const metadata: Metadata = { title: "Get to know me" };

// Screen 1 of 4: who the app is for. Prefilled from mission.config.ts; saved
// to data/profile.json. Home redirects here until it's done.
export default function OnboardPage() {
  return (
    <PageShell step={1} title="Hey there, superstar! ⚽" intro="Let's set up your player profile">
      <Card className="relative max-w-xl">
        <span aria-hidden className="pointer-events-none absolute left-3 top-3 opacity-20">⚽</span>
        <span aria-hidden className="pointer-events-none absolute right-3 top-3 opacity-20">⚽</span>
        <span aria-hidden className="pointer-events-none absolute bottom-3 left-3 opacity-20">⚽</span>
        <span aria-hidden className="pointer-events-none absolute bottom-3 right-3 opacity-20">⚽</span>
        <Suspense fallback={<p className="text-ink-muted">Loading…</p>}>
          <OnboardForm />
        </Suspense>
      </Card>
    </PageShell>
  );
}

async function OnboardForm() {
  const profile = await getProfile();
  const defaults = {
    name: profile?.learnerName ?? mission.learner.name,
    persona: profile?.persona ?? mission.learner.persona,
    goal: profile?.goal ?? mission.learner.goal,
    topic: profile?.topic ?? mission.topic,
    level: (profile?.level ?? mission.level) as string,
  };

  return (
    <form action={saveOnboarding} className="grid gap-5">
      <div aria-hidden className="mx-auto grid size-20 place-items-center rounded-full border-4 border-brand-ink bg-surface-muted text-4xl">
        👕
      </div>
      <input type="hidden" name="persona" value={defaults.persona} />
      <TextField
        label="Your name"
        name="name"
        required
        maxLength={40}
        defaultValue={defaults.name}
        autoComplete="off"
        className="[&_input]:bg-surface-muted"
      />
      <TextField
        label="What are you learning?"
        name="topic"
        maxLength={120}
        defaultValue={defaults.topic === "fractions" ? "Fractions 🍕" : defaults.topic}
        autoComplete="off"
        className="[&_input]:bg-surface-muted"
      />
      <TextField
        label="Why are you learning it?"
        name="goal"
        maxLength={200}
        defaultValue={defaults.goal === mission.learner.goal ? "To get better at math and score goals! ⚽" : defaults.goal}
        autoComplete="off"
        className="[&_input]:bg-surface-muted"
      />
      <fieldset className="grid gap-2">
        <legend className="field-label mb-2">What&apos;s your level?</legend>
        <div className="grid grid-cols-3 gap-2">
          {(["beginner", "intermediate", "advanced"] as const).map((level) => (
            <label key={level} className="cursor-pointer">
              <input type="radio" name="level" value={level} defaultChecked={defaults.level === level} className="peer sr-only" />
              <span className="flex h-11 items-center justify-center gap-1 rounded-full border-2 border-line bg-surface text-sm font-bold text-ink peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-ink peer-focus-visible:ring-2 peer-focus-visible:ring-focus">
                {level[0].toUpperCase() + level.slice(1)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Button type="submit" size="lg" data-step="save-profile" className="h-14 text-lg">
        Save &amp; Kick Off! ⚽
      </Button>
    </form>
  );
}
