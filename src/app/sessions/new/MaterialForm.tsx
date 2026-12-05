"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Notice } from "@/components/ui";
import { mission } from "@mission";
import { MAX_FILES, MAX_PAGES, PrepError, preparePages } from "@/lib/upload/prepare";
import { saveMaterial, startSession } from "./actions";

const ACCEPTS: Record<string, string> = {
  photo: "image/jpeg,image/png,image/webp,image/heic,image/heif",
  pdf: "application/pdf",
};

type Status = { kind: "idle" } | { kind: "working"; message: string } | { kind: "error"; message: string };

export function MaterialForm({ kinds }: { kinds: string[] }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const working = status.kind === "working";
  const allowText = kinds.includes("text");
  const fileKinds = kinds.filter((k) => k !== "text");
  const accept = fileKinds.flatMap((k) => (ACCEPTS[k] ?? "").split(",")).filter(Boolean).join(",");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = String(form.get("text") ?? "").trim();
    if (!text && !files.length) {
      return setStatus({ kind: "error", message: "Add some text or choose a photo or PDF first." });
    }

    let sessionId: string | undefined;
    try {
      setStatus({ kind: "working", message: "Starting the session…" });
      const started = await startSession();
      if ("error" in started) throw new PrepError(started.error);
      sessionId = started.sessionId;

      let pageCount = 0;
      if (files.length) {
        const pages = await preparePages(files, (done, total) =>
          setStatus({ kind: "working", message: `Preparing files (${Math.min(done + 1, total)} of ${total})…` }),
        );
        for (const [i, page] of pages.entries()) {
          setStatus({ kind: "working", message: `Uploading page ${i + 1} of ${pages.length}…` });
          const res = await fetch(`/api/sessions/${sessionId}/pages/${i + 1}`, {
            method: "POST",
            headers: { "Content-Type": "image/jpeg" },
            body: page.blob,
          });
          if (!res.ok) throw new PrepError(`Page ${i + 1} (${page.label}) didn't upload. Check your connection and try again.`);
        }
        pageCount = pages.length;
      }

      setStatus({ kind: "working", message: "Saving…" });
      const saved = await saveMaterial({ sessionId, text, pageCount });
      if ("error" in saved) throw new PrepError(saved.error);
    } catch (e) {
      const message = e instanceof PrepError ? e.message : "Something went wrong. Please try again.";
      setStatus({ kind: "error", message });
      return;
    }
    router.push(`/sessions/${sessionId}/material`);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      {fileKinds.length > 0 && (
        <label
          htmlFor="files"
          className="grid cursor-pointer place-items-center gap-1 rounded-card border-2 border-dashed border-brand-ink bg-surface px-4 py-8 text-center"
        >
          <span aria-hidden className="text-5xl">📷</span>
          <span className="font-display text-lg font-extrabold text-brand-ink">Tap to take a photo of your worksheet</span>
          <span className="text-sm text-ink-muted">{mission.material.examples}</span>
          <input
            id="files"
            type="file"
            multiple
            accept={accept}
            disabled={working}
            onChange={(e) => {
              setFiles(Array.from(e.target.files ?? []).slice(0, MAX_FILES));
              setStatus({ kind: "idle" });
            }}
            className="sr-only"
          />
          {files.length > 0 && (
            <ul className="mt-2 text-sm text-ink">
              {files.map((f) => (
                <li key={f.name + f.size}>✅ {f.name}</li>
              ))}
            </ul>
          )}
          <span className="text-xs text-ink-muted">
            Photos or a PDF; up to {MAX_FILES} files, {MAX_PAGES} pages total.
          </span>
        </label>
      )}

      {allowText && fileKinds.length > 0 && (
        <div className="flex items-center gap-3 text-sm font-bold text-ink-muted" aria-hidden>
          <span className="h-px flex-1 bg-line" /> OR <span className="h-px flex-1 bg-line" />
        </div>
      )}

      {allowText && (
        <div className="grid gap-2">
          <label htmlFor="text" className="sr-only">
            Paste your notes
          </label>
          <textarea
            id="text"
            name="text"
            rows={4}
            disabled={working}
            placeholder="Paste your notes here..."
            className="rounded-card border border-line bg-surface-muted px-4 py-3 text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>
      )}

      {status.kind === "error" && <Notice tone="danger">{status.message}</Notice>}
      {status.kind === "working" && <Notice>{status.message}</Notice>}

      <Button type="submit" size="lg" disabled={working} className="h-14 text-lg">
        {working ? "Working…" : "Start Practice! ⚽"}
      </Button>
    </form>
  );
}
