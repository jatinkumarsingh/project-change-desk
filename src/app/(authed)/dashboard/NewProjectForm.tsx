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
    <form onSubmit={submit} className="surface-card rounded-xl p-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor="new-project" className="sr-only">
          Project name
        </label>
        <Input
          id="new-project"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New project name, e.g. Cedar Heights"
          className="flex-1 border-transparent bg-transparent shadow-none hover:border-transparent focus:bg-white/[0.03]"
        />
        <Button
          type="submit"
          disabled={busy || !name.trim()}
          leading={busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
        >
          {busy ? "Creating" : "Create project"}
        </Button>
      </div>
      {err && (
        <p role="alert" className="px-3 pb-1 pt-2 text-xs text-[#ff8b8b]">
          {err}
        </p>
      )}
    </form>
  );
}
