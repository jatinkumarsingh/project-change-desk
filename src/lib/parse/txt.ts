export async function parseTxt(buffer: Buffer): Promise<string> {
  const text = buffer.toString("utf8").trim();
  if (!text) throw new Error("Empty text file");
  return text;
}
