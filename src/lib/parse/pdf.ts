export async function parsePdf(buffer: Buffer): Promise<string> {
  // Dynamic import because pdf-parse's module top-level reads a test file in some environments.
  const mod = await import("pdf-parse");
  const pdfParse = (mod.default ?? mod) as (b: Buffer) => Promise<{ text: string }>;
  const result = await pdfParse(buffer);
  const text = (result.text ?? "").trim();
  if (!text) throw new Error("PDF contained no extractable text");
  return text;
}
