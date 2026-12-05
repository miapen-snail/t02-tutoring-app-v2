import Link from "next/link";
import type { ReactNode } from "react";
import { APP_NAME } from "@/theme/brand";
import { cx } from "./cx";

const STEPS = 4;

/** The frame around every screen: the app bar, the 4-step bar, then the page's title and content. */
export function PageShell({
  title,
  intro,
  actions,
  step,
  stepLabel,
  children,
}: {
  title?: ReactNode;
  intro?: ReactNode;
  /** Controls on the right of the app bar, e.g. a sign-out button. */
  actions?: ReactNode;
  /** Which of the four screens this is (1-4); shows the progress bar and "Step n of 4". */
  step?: 1 | 2 | 3 | 4;
  /** Words after "Step n of 4", e.g. "Practice". */
  stepLabel?: string;
  children: ReactNode;
}) {
  return (
    <>
      <header className="app-bar bg-brand text-brand-ink">
        <div className="mx-auto flex h-14 w-full max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="app-name font-display text-xl tracking-tight">
            <span aria-hidden>⚽ </span>
            {APP_NAME}
          </Link>
          {actions ?? (
            <Link
              href="/onboard"
              aria-label="Player profile"
              className="grid size-8 place-items-center rounded-full border-2 border-brand-ink text-sm"
            >
              <span aria-hidden>👤</span>
            </Link>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {step && (
          <ol className="mb-5 grid grid-cols-4 gap-2" aria-label={`Step ${step} of ${STEPS}`}>
            {Array.from({ length: STEPS }, (_, i) => (
              <li
                key={i}
                className={cx(
                  "h-2 rounded-full",
                  i + 1 < step ? "bg-brand-ink" : i + 1 === step ? "bg-accent" : "bg-line opacity-50",
                )}
              />
            ))}
          </ol>
        )}
        {(title || intro || step) && (
          <div className="mb-6">
            {step && (
              <p className="mb-1 text-sm font-bold text-accent">
                Step {step} of {STEPS}
                {stepLabel ? ` — ${stepLabel}` : ""}
              </p>
            )}
            {title && <h1 className="font-display text-3xl tracking-tight">{title}</h1>}
            {intro && <p className="mt-1 max-w-2xl text-ink">{intro}</p>}
          </div>
        )}
        {children}
      </main>
    </>
  );
}
