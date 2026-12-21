"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";

export default function MarkReadButton({ alertId }: { alertId: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function mark() {
    setBusy(true);
    await fetch(`/api/alerts/${alertId}/read`, { method: "POST" });
    setBusy(false);
    router.refresh();
  }

  return (
    <button
      onClick={mark}
      disabled={busy}
      className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-xs text-ink-muted transition-colors hover:bg-white/[0.05] hover:text-ink disabled:opacity-50"
    >
      {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
      Mark read
    </button>
  );
}
