import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-parse"],
  // Pin the workspace root so Next doesn't infer /Users/vansh (which has a stray pnpm-lock.yaml).
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
