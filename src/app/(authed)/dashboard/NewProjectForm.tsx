"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Plus } from "lucide-react";

export default function NewProjectForm() {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setBusy(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setErr(body.error ?? "Failed");
      return;
    }
    setName("");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="rounded-md border border-border bg-surface p-3 shadow-card">
      <div className="flex gap-2 items-center">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Project name, e.g. Cedar Heights"
          className="flex-1"
        />
        <Button
          type="submit"
          disabled={busy || !name.trim()}
          leading={busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
        >
          {busy ? "Creating" : "Create project"}
        </Button>
      </div>
      {err && <p className="mt-2 text-xs text-rose-600">{err}</p>}
    </form>
  );
}
