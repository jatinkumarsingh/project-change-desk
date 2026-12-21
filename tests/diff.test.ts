import { describe, expect, it, vi, beforeEach } from "vitest";

// Mock the AI client BEFORE importing runDiff.
vi.mock("@/lib/ai/client", () => {
  const create = vi.fn();
  return {
    assertAI: () => ({ chat: { completions: { create } } }),
    AI_MODEL: "openai/gpt-oss-120b",
    AI_TIMEOUT_MS: 30_000,
    __create: create, // exposed for test inspection
  };
});

import * as aiClient from "@/lib/ai/client";
import { runDiff } from "@/lib/ai/runDiff";

const create = (aiClient as any).__create as ReturnType<typeof vi.fn>;

const CEDAR_V1 =
  "Project: Cedar Heights (fictional). Entrance facade: limestone. Clubhouse area: 1,200 sqm. Sales gallery opening: 15 March 2027. Apartment mix: 2 and 3 BHK.";
const CEDAR_V2 =
  "Project: Cedar Heights (fictional). Entrance facade: terracotta. Clubhouse area: 1,350 sqm. Sales gallery opening: 22 March 2027. Apartment mix: 2 and 3 BHK.";

function mockAIResponse(changes: unknown[]) {
  create.mockResolvedValueOnce({
    choices: [{ message: { content: JSON.stringify({ changes }) } }],
    usage: { total_tokens: 420 },
  });
}

beforeEach(() => {
  create.mockReset();
});

describe("runDiff", () => {
  it("extracts the three Cedar Heights changes from the mocked AI response", async () => {
    mockAIResponse([
      {
        field: "entrance_facade",
        old_value: "limestone",
        new_value: "terracotta",
        evidence_old: "Entrance facade: limestone",
        evidence_new: "Entrance facade: terracotta",
        affected_department: "MARKETING",
        suggested_action: "Update marketing collateral with new facade material.",
        confidence: "CERTAIN",
      },
      {
        field: "clubhouse_area",
        old_value: "1,200 sqm",
        new_value: "1,350 sqm",
        evidence_old: "Clubhouse area: 1,200 sqm",
        evidence_new: "Clubhouse area: 1,350 sqm",
        affected_department: "SALES",
        suggested_action: "Revise clubhouse spec in sales decks.",
        confidence: "CERTAIN",
      },
      {
        field: "sales_gallery_opening",
        old_value: "15 March 2027",
        new_value: "22 March 2027",
        evidence_old: "Sales gallery opening: 15 March 2027",
        evidence_new: "Sales gallery opening: 22 March 2027",
        affected_department: "OPERATIONS",
        suggested_action: "Reschedule opening-day logistics.",
        confidence: "CERTAIN",
      },
    ]);

    const result = await runDiff(CEDAR_V1, CEDAR_V2);
    expect(result.changes).toHaveLength(3);
    expect(result.tokensUsed).toBe(420);
    expect(result.changes.map((c) => c.field)).toEqual([
      "entrance_facade",
      "clubhouse_area",
      "sales_gallery_opening",
    ]);
    for (const c of result.changes) {
      expect(c.confidence).toBe("CERTAIN");
      expect(c.evidenceGuardTriggered).toBe(false);
    }
  });

  it("downgrades confidence to UNCERTAIN when evidence is not in the source text", async () => {
    mockAIResponse([
      {
        field: "fabricated_field",
        old_value: "A",
        new_value: "B",
        evidence_old: "A quote that does not appear in version 1 at all",
        evidence_new: "Another quote that is not in version 2",
        affected_department: "SALES",
        suggested_action: "Investigate.",
        confidence: "CERTAIN",
      },
    ]);

    const result = await runDiff(CEDAR_V1, CEDAR_V2);
    expect(result.changes).toHaveLength(1);
    expect(result.changes[0].confidence).toBe("UNCERTAIN");
    expect(result.changes[0].evidenceGuardTriggered).toBe(true);
  });

  it("returns empty changes when AI finds no difference", async () => {
    mockAIResponse([]);
    const result = await runDiff(CEDAR_V1, CEDAR_V1);
    expect(result.changes).toEqual([]);
  });

  it("surfaces AI errors so the caller can mark the Diff FAILED", async () => {
    create.mockRejectedValueOnce(new Error("OpenAI 503"));
    await expect(runDiff(CEDAR_V1, CEDAR_V2)).rejects.toThrow(/OpenAI 503/);
  });
});
