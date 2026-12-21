import { z } from "zod";

export const Department = z.enum([
  "MARKETING",
  "SALES",
  "OPERATIONS",
  "DESIGN",
  "OTHER",
]);
export type Department = z.infer<typeof Department>;

export const Confidence = z.enum(["CERTAIN", "INFERRED", "UNCERTAIN"]);
export type Confidence = z.infer<typeof Confidence>;

export const ChangeItemAI = z.object({
  field: z.string().min(1),
  old_value: z.string(),
  new_value: z.string(),
  evidence_old: z.string(),
  evidence_new: z.string(),
  affected_department: Department,
  suggested_action: z.string().min(1),
  confidence: Confidence,
});
export type ChangeItemAI = z.infer<typeof ChangeItemAI>;

export const DiffResponse = z.object({
  changes: z.array(ChangeItemAI),
});
export type DiffResponse = z.infer<typeof DiffResponse>;

/**
 * JSON Schema for OpenAI Structured Outputs. Mirrors the zod schema above.
 * We keep this hand-written so we have full control over `strict: true` and
 * `additionalProperties: false`, which are required by the Structured Outputs API.
 */
export const DIFF_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["changes"],
  properties: {
    changes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "field",
          "old_value",
          "new_value",
          "evidence_old",
          "evidence_new",
          "affected_department",
          "suggested_action",
          "confidence",
        ],
        properties: {
          field: { type: "string" },
          old_value: { type: "string" },
          new_value: { type: "string" },
          evidence_old: { type: "string" },
          evidence_new: { type: "string" },
          affected_department: {
            type: "string",
            enum: ["MARKETING", "SALES", "OPERATIONS", "DESIGN", "OTHER"],
          },
          suggested_action: { type: "string" },
          confidence: {
            type: "string",
            enum: ["CERTAIN", "INFERRED", "UNCERTAIN"],
          },
        },
      },
    },
  },
} as const;
