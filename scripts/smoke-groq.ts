// End-to-end smoke test: hit real Groq via our runDiff pipeline.
// Usage: npx tsx scripts/smoke-groq.ts
import "dotenv/config";
import { runDiff } from "../src/lib/ai/runDiff";

const V1 =
  "Project: Cedar Heights (fictional). Entrance facade: limestone. Clubhouse area: 1,200 sqm. Sales gallery opening: 15 March 2027. Apartment mix: 2 and 3 BHK.";
const V2 =
  "Project: Cedar Heights (fictional). Entrance facade: terracotta. Clubhouse area: 1,350 sqm. Sales gallery opening: 22 March 2027. Apartment mix: 2 and 3 BHK.";

async function main() {
  console.log(`Model: ${process.env.GROQ_MODEL}`);
  console.log(`Base URL: ${process.env.GROQ_BASE_URL}`);
  console.log(`Key configured: ${process.env.GROQ_API_KEY ? "yes" : "NO"}`);
  console.log("---");
  const start = Date.now();
  const result = await runDiff(V1, V2);
  const ms = Date.now() - start;
  console.log(`Latency: ${ms} ms`);
  console.log(`Tokens used: ${result.tokensUsed}`);
  console.log(`Changes: ${result.changes.length}`);
  for (const c of result.changes) {
    console.log(
      `  • ${c.field} [${c.confidence}${c.evidenceGuardTriggered ? "/GUARD" : ""}] (${c.affected_department}): "${c.old_value}" → "${c.new_value}"`,
    );
    console.log(`    evidence_old: "${c.evidence_old}"`);
    console.log(`    evidence_new: "${c.evidence_new}"`);
    console.log(`    action: ${c.suggested_action}`);
  }
}

main().catch((e) => {
  console.error("SMOKE FAILED:", e);
  process.exit(1);
});
