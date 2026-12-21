"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RotateCw, Loader2 } from "lucide-react";

export default function RetryDiffButton({ diffId }: { diffId: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function retry() {
    setBusy(true);
    setErr(null);
    const res = await fetch(`/api/diffs/${diffId}/retry`, { method: "POST" });
    setBusy(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setErr(body.error ?? "Retry failed");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3">
      <Button
        onClick={retry}
        disabled={busy}
        leading={busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCw className="h-3.5 w-3.5" />}
      >
        {busy ? "Retrying" : "Retry AI comparison"}
      </Button>
      {err && <span role="alert" className="text-xs text-[#ff8b8b]">{err}</span>}
    </div>
  );
}
