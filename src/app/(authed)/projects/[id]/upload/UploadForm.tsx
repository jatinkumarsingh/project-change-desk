"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Upload, Loader2, FileText, X } from "lucide-react";
import { cn } from "@/lib/cn";

export default function UploadForm({ projectId }: { projectId: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setErr(null);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`/api/projects/${projectId}/versions`, {
      method: "POST",
      body: form,
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setErr(body.error ?? "Upload failed");
      return;
    }
    router.push(`/projects/${projectId}`);
    router.refresh();
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) setFile(f);
  }

  return (
    <form onSubmit={submit} className="max-w-xl space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Choose a file to upload"
        className={cn(
          "group relative flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-dashed px-6 py-14 text-center transition-all duration-250",
          dragging
            ? "scale-[1.01] border-[var(--brand-ink)] bg-[var(--brand-soft)]"
            : "border-border-strong bg-white/[0.015] hover:border-[color-mix(in_oklab,var(--brand-ink)_50%,transparent)] hover:bg-white/[0.03]",
        )}
      >
        <div
          aria-hidden
          className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_50%_70%_at_50%_50%,#000,transparent)]"
        />
        <div className="surface-card relative mb-1 flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted transition-transform duration-250 ease-spring group-hover:-translate-y-1 group-hover:text-ink">
          <Upload className="h-5 w-5" />
        </div>
        <p className="relative text-sm font-medium text-ink">
          {dragging ? "Drop to upload" : "Drop a file or click to browse"}
        </p>
        <p className="relative text-xs text-ink-subtle">
          Supports .txt and text-based .pdf · max 2 MB
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.pdf,text/plain,application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="hidden"
        />
      </div>

      {file && (
        <div className="surface-card flex items-center gap-3 rounded-xl p-3 animate-in fade-in slide-in-from-bottom-1 duration-300">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-white/[0.03] text-ink-muted">
            <FileText className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink font-mono">{file.name}</p>
            <p className="text-[11px] text-ink-subtle">
              {(file.size / 1024).toFixed(1)} KB · {file.type || "unknown"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFile(null)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
            aria-label="Clear file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={busy || !file}
          leading={busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
        >
          {busy ? "Uploading" : "Upload version"}
        </Button>
      </div>

      {err && (
        <p role="alert" className="rounded-md border border-danger/25 bg-danger/10 px-3 py-2 text-xs text-[#ff8b8b]">
          {err}
        </p>
      )}
    </form>
  );
}
