import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { PageShell } from "@/components/ui";
import { getProfile } from "@/lib/store";
import { mission } from "@mission";
import { MaterialForm } from "./MaterialForm";
import { useSample } from "./actions";

export const metadata: Metadata = { title: "What I'm studying" };

// Screen 2 of 4: the material to practice from — pasted text and/or photos or
// a PDF, or the bundled sample material.
export default function NewSessionPage() {
  return (
    <PageShell step={2} title="Load Your Playbook! 📋" intro={mission.material.prompt}>
      <div className="max-w-xl">
        <Link href="/" className="mb-4 inline-block text-sm font-bold text-brand-ink">
          ← Back
        </Link>
        <Suspense fallback={<p className="text-ink-muted">Loading…</p>}>
          <MaterialGate />
        </Suspense>
      </div>
    </PageShell>
  );
}

async function MaterialGate() {
  const profile = await getProfile();
  if (!profile) redirect("/onboard");
  return (
    <div className="grid gap-5">
      <MaterialForm kinds={mission.material.kinds} />
      <div>
        <p className="mb-2 font-bold text-ink">Or try this sample ⚽</p>
        <div className="rounded-card border-2 border-accent/40 bg-[#fffbe6] p-5">
          <p className="mb-2 font-display font-extrabold text-brand-ink">Sample: 4th Grade Fractions</p>
          <ol className="grid gap-2 text-ink">
            <li>1. Which pizza shows 1/2? 🍕🍕🍕🍕</li>
            <li>2. What is 1/4 + 1/4?</li>
            <li>3. Which fraction is bigger: 2/3 or 1/3?</li>
          </ol>
          <form action={useSample} className="mt-3">
            <button type="submit" data-step="use-sample" className="font-bold text-accent hover:underline">
              Use this sample →
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
