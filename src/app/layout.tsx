import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getTheme } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Change Desk",
  description: "AI-assisted change management for real-estate project briefs",
};

function hexToSoft(hex: string, alpha = 0.08): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(15,118,110,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [session, theme] = await Promise.all([auth(), getTheme()]);
  let brand = theme === "dark" ? "#2dd4bf" : "#0f766e";
  if (session?.user?.orgId) {
    const org = await prisma.organisation.findUnique({
      where: { id: session.user.orgId },
      select: { brandingPrimary: true },
    });
    if (org?.brandingPrimary) brand = org.brandingPrimary;
  }
  const brandSoft = hexToSoft(brand, theme === "dark" ? 0.14 : 0.1);
  const brandGlow = hexToSoft(brand, 0.4);

  const cssVars = {
    ["--brand" as string]: brand,
    ["--brand-soft" as string]: brandSoft,
    ["--brand-glow" as string]: brandGlow,
  } as React.CSSProperties;

  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} ${theme === "dark" ? "dark" : ""}`}
      suppressHydrationWarning
    >
      <body style={cssVars} className="font-sans antialiased">
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
