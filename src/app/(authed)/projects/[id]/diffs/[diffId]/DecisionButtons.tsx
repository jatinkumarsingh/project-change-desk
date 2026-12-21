"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, X, Loader2 } from "lucide-react";

export default function DecisionButtons({ itemId }: { itemId: string }) {
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState<"APPROVED" | "REJECTED" | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function decide(decision: "APPROVED" | "REJECTED") {
    setBusy(decision);
    setErr(null);
    const res = await fetch(`/api/change-items/${itemId}/decision`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, comment: comment || null }),
    });
    setBusy(null);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setErr(body.error ?? "Failed");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Optional comment for the audit trail"
        aria-label="Decision comment"
        className="min-w-0 flex-1 basis-56"
      />
      <Button
        type="button"
        variant="success"
        size="sm"
        onClick={() => decide("APPROVED")}
        disabled={busy !== null}
        leading={
          busy === "APPROVED" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Check className="h-3.5 w-3.5" />
          )
        }
      >
        Approve
      </Button>
      <Button
        type="button"
        variant="danger"
        size="sm"
        onClick={() => decide("REJECTED")}
        disabled={busy !== null}
        leading={
          busy === "REJECTED" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <X className="h-3.5 w-3.5" />
          )
        }
      >
        Reject
      </Button>
      {err && <span role="alert" className="basis-full text-xs text-[#ff8b8b]">{err}</span>}
    </div>
  );
}
