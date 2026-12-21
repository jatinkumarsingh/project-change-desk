"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Loader2, Palette } from "lucide-react";

type Initial = {
  name: string;
  brandingPrimary: string;
  brandingLogoUrl: string;
  requireReviewer: boolean;
  minReviewers: number;
};

export default function OrgForm({ initial }: { initial: Initial }) {
  const [state, setState] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    setSaved(false);
    const res = await fetch("/api/admin/org", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
    setBusy(false);
    if (!res.ok) {
      const b = await res.json().catch(() => ({}));
      setErr(b.error ?? "Failed");
      return;
    }
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="max-w-lg space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="name">Organisation name</Label>
        <Input
          id="name"
          value={state.name}
          onChange={(e) => setState({ ...state, name: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="brand">Primary brand colour</Label>
        <div className="flex items-center gap-2">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
            style={{ background: state.brandingPrimary }}
            aria-hidden
          >
            <Palette className="h-4 w-4 text-white mix-blend-difference" />
          </div>
          <Input
            id="brand"
            value={state.brandingPrimary}
            onChange={(e) => setState({ ...state, brandingPrimary: e.target.value })}
            placeholder="#5e6ad2"
            className="font-mono"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="logo">Logo URL (optional)</Label>
        <Input
          id="logo"
          value={state.brandingLogoUrl}
          onChange={(e) => setState({ ...state, brandingLogoUrl: e.target.value })}
          placeholder="https://..."
        />
      </div>

      <div className="rounded-xl border border-border bg-white/[0.02] p-4 transition-colors hover:border-border-strong">
        <label className="flex items-start gap-3 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={state.requireReviewer}
            onChange={(e) => setState({ ...state, requireReviewer: e.target.checked })}
            className="mt-0.5 h-4 w-4 cursor-pointer accent-[var(--brand)]"
          />
          <span>
            <span className="font-medium text-ink">Require reviewer approval</span>
            <span className="mt-0.5 block text-xs text-ink-muted">
              Changes only become current and appear in the approved feed after a reviewer approves them.
            </span>
          </span>
        </label>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="min">Minimum reviewers</Label>
        <Input
          id="min"
          type="number"
          min={1}
          max={5}
          value={state.minReviewers}
          onChange={(e) => setState({ ...state, minReviewers: Number(e.target.value) })}
          className="w-24 font-mono"
        />
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button
          type="submit"
          disabled={busy}
          leading={busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
        >
          {busy ? "Saving" : "Save settings"}
        </Button>
        {saved && (
          <span role="status" className="inline-flex items-center gap-1 text-xs font-medium text-success animate-in fade-in zoom-in-95 duration-300">
            <Check className="h-3.5 w-3.5" />
            Saved
          </span>
        )}
        {err && <span role="alert" className="text-xs text-[#ff8b8b]">{err}</span>}
      </div>
    </form>
  );
}
