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
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-6 py-12 text-center transition-all",
          dragging
            ? "border-[var(--brand)] bg-[var(--brand-soft)]"
            : "border-border bg-subtle/40 hover:border-border-strong hover:bg-subtle/80",
        )}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-surface text-ink-muted shadow-card">
          <Upload className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium text-ink">
          {dragging ? "Drop to upload" : "Drop a file or click to browse"}
        </p>
        <p className="text-xs text-ink-subtle">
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
        <div className="flex items-center gap-3 rounded-md border border-border bg-surface p-3 shadow-card">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-subtle text-ink-muted">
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
            className="flex h-7 w-7 items-center justify-center rounded text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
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
        <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {err}
        </p>
      )}
    </form>
  );
}
