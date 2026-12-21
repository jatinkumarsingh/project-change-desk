import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Change Desk",
  description: "AI-assisted change management for real-estate project briefs",
};

export const viewport: Viewport = {
  themeColor: "#08090a",
  colorScheme: "dark",
};

const DEFAULT_BRAND = "#5e6ad2";

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(clean)) return `rgba(94, 106, 210, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  let brand = DEFAULT_BRAND;
  if (session?.user?.orgId) {
    const org = await prisma.organisation.findUnique({
      where: { id: session.user.orgId },
      select: { brandingPrimary: true },
    });
    if (org?.brandingPrimary && /^#[0-9a-f]{6}$/i.test(org.brandingPrimary)) {
      brand = org.brandingPrimary;
    }
  }

  const cssVars = {
    ["--brand" as string]: brand,
    ["--brand-soft" as string]: hexToRgba(brand, 0.14),
    ["--brand-glow" as string]: hexToRgba(brand, 0.45),
  } as React.CSSProperties;

  return (
    <html lang="en" className={`dark ${GeistSans.variable} ${GeistMono.variable}`}>
      <body style={cssVars} className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
