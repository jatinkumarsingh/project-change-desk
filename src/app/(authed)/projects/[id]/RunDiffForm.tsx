"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Sparkles, ArrowRight } from "lucide-react";

type VersionOption = { id: string; versionNumber: number };

export default function RunDiffForm({
  projectId,
  versions,
}: {
  projectId: string;
  versions: VersionOption[];
}) {
  const sorted = [...versions].sort((a, b) => b.versionNumber - a.versionNumber);
  const [oldId, setOldId] = useState(sorted[1]?.id ?? "");
  const [newId, setNewId] = useState(sorted[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const res = await fetch(`/api/projects/${projectId}/diffs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldVersionId: oldId, newVersionId: newId }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setErr(body.error ?? "Failed");
      if (body.diffId) router.push(`/projects/${projectId}/diffs/${body.diffId}`);
      return;
    }
    router.push(`/projects/${projectId}/diffs/${body.diff.id}`);
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
      <div className="space-y-1.5">
        <Label htmlFor="old-v">Previous version</Label>
        <Select id="old-v" value={oldId} onChange={(e) => setOldId(e.target.value)} className="w-28">
          {sorted.map((v) => (
            <option key={v.id} value={v.id}>v{v.versionNumber}</option>
          ))}
        </Select>
      </div>

      <ArrowRight className="mb-2.5 h-4 w-4 text-ink-subtle" />

      <div className="space-y-1.5">
        <Label htmlFor="new-v">New version</Label>
        <Select id="new-v" value={newId} onChange={(e) => setNewId(e.target.value)} className="w-28">
          {sorted.map((v) => (
            <option key={v.id} value={v.id}>v{v.versionNumber}</option>
          ))}
        </Select>
      </div>

      <Button
        type="submit"
        disabled={busy || oldId === newId}
        leading={busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
      >
        {busy ? "Analyzing" : "Run AI comparison"}
      </Button>
      {err && <span role="alert" className="self-center text-xs text-[#ff8b8b]">{err}</span>}
    </form>
  );
}
