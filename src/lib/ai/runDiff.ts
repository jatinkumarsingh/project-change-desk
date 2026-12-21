import {
  ChangeItemAI,
  Confidence,
  DiffResponse,
} from "@/lib/ai/schema";
import { AI_MODEL, AI_TIMEOUT_MS, assertAI } from "@/lib/ai/client";

// Groq exposes json_object mode (universally supported) rather than OpenAI's
// strict json_schema on every model. We describe the schema in the prompt and
// validate it with zod on receipt (DiffResponse.parse).
const SYSTEM_PROMPT = `You are a document-change analyst for a real-estate developer.
You will be given two versions of the same project brief: VERSION 1 (old) and VERSION 2 (new).

Return a single JSON object with this exact shape and nothing else:
{
  "changes": [
    {
      "field": string,
      "old_value": string,
      "new_value": string,
      "evidence_old": string,
      "evidence_new": string,
      "affected_department": "MARKETING" | "SALES" | "OPERATIONS" | "DESIGN" | "OTHER",
      "suggested_action": string,
      "confidence": "CERTAIN" | "INFERRED" | "UNCERTAIN"
    }
  ]
}

Rules for each change:
- "field" is a short snake_case name, e.g. "entrance_facade", "clubhouse_area", "sales_gallery_opening".
- "evidence_old" MUST be a verbatim quote from VERSION 1; "evidence_new" MUST be a verbatim quote from VERSION 2.
- "affected_department" is the department most impacted.
- "suggested_action" is one short sentence of what that department should do.
- "confidence" is CERTAIN if both versions explicitly state the values; INFERRED if reasoned from context; UNCERTAIN if ambiguous.

Global rules:
- Only include real differences between the two documents.
- Never invent values. If you cannot find the exact quoted evidence, do not include the item.
- If the two documents are identical, return {"changes": []}.
- Output nothing outside the JSON object (no prose, no markdown fences).`;

export type DiffResult = {
  changes: Array<
    ChangeItemAI & { confidence: Confidence; evidenceGuardTriggered: boolean }
  >;
  raw: unknown;
  tokensUsed: number | null;
};

/**
 * Evidence guard: if the quoted evidence doesn't actually appear in the source text,
 * the AI may be hallucinating. We don't drop the item (the diff might still be real),
 * but we downgrade confidence to UNCERTAIN and flag it.
 */
function guardEvidence(
  item: ChangeItemAI,
  oldText: string,
  newText: string,
): ChangeItemAI & { evidenceGuardTriggered: boolean } {
  const normOld = oldText.toLowerCase();
  const normNew = newText.toLowerCase();
  const oldFound = normOld.includes(item.evidence_old.toLowerCase().trim());
  const newFound = normNew.includes(item.evidence_new.toLowerCase().trim());
  if (oldFound && newFound) {
    return { ...item, evidenceGuardTriggered: false };
  }
  return {
    ...item,
    confidence: "UNCERTAIN",
    evidenceGuardTriggered: true,
  };
}

/**
 * Run the AI diff via Groq's OpenAI-compatible API. Throws on failure;
 * caller is responsible for persisting the Diff row's FAILED state + errorMessage.
 */
export async function runDiff(
  oldText: string,
  newText: string,
): Promise<DiffResult> {
  const client = assertAI();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const completion = await client.chat.completions.create(
      {
        model: AI_MODEL,
        temperature: 0,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `--- VERSION 1 ---\n${oldText}\n\n--- VERSION 2 ---\n${newText}`,
          },
        ],
        response_format: { type: "json_object" },
      },
      { signal: controller.signal },
    );

    const content = completion.choices[0]?.message?.content ?? "{}";
    const parsed = DiffResponse.parse(JSON.parse(content));

    const guarded = parsed.changes.map((c) =>
      guardEvidence(c, oldText, newText),
    );

    return {
      changes: guarded,
      raw: completion,
      tokensUsed: completion.usage?.total_tokens ?? null,
    };
  } finally {
    clearTimeout(timeout);
  }
}
