// Tests read env vars directly from the shell. Set sensible defaults if absent.
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:./test.db";
}
if (!process.env.AUTH_SECRET) {
  process.env.AUTH_SECRET = "test-secret-not-for-prod";
}
if (!process.env.GROQ_API_KEY) {
  // Tests mock the AI client; a dummy key satisfies assertAI().
  process.env.GROQ_API_KEY = "gsk-test-dummy";
}
