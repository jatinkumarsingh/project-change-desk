"use client";

import { signIn } from "next-auth/react";
import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  BellRing,
  CheckCheck,
  GitCompareArrows,
  Upload,
  Building2,
  ChevronDown,
  FileSearch,
  History,
  Loader2,
  Palette,
  ShieldCheck,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EdgeBeam } from "@/components/motion/edge-beam";
import { SmokeBackground } from "@/components/motion/smoke-background";
import { FadeIn, FadeInItem, FadeInStagger } from "@/components/motion/fade-in";
import { cn } from "@/lib/cn";

const DEMO_ORGS = [
  {
    org: "Alpha",
    domain: "alpha.test",
    roles: ["Designer", "Reviewer", "Marketing", "Admin"],
  },
  {
    org: "Beta",
    domain: "beta.test",
    roles: ["Designer", "Reviewer", "Admin"],
  },
];

// How the product works
const STEPS = [
  { n: "01", icon: Upload, title: "Upload", body: "Drop a revised brief as plain text or PDF. Every upload becomes an immutable version." },
  { n: "02", icon: GitCompareArrows, title: "Compare", body: "The model extracts each changed field with the exact sentence it came from." },
  { n: "03", icon: CheckCheck, title: "Review", body: "Reviewers approve or reject line by line. Every decision lands in the audit log." },
  { n: "04", icon: BellRing, title: "Notify", body: "Affected departments are alerted, and only see changes that have been cleared." },
];

type Feature = {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  body: string;
  wide?: boolean;
  visual?: "evidence" | "alert" | "brand";
};

// Bento order: [wide, 1] / [1, wide] / [1, wide]
const FEATURES: Feature[] = [
  { icon: FileSearch, title: "Evidence on every change", body: "Each extracted change quotes the exact line from the old and new brief, so nobody has to take the model's word for it.", wide: true, visual: "evidence" },
  { icon: ShieldCheck, title: "Role-based access", body: "Designers upload, reviewers decide, marketing sees only what's approved, and admins run the workspace." },
  { icon: History, title: "Full audit trail", body: "Every approval and rejection is stored with the reviewer, the time and an optional comment." },
  { icon: Bell, title: "Department alerts", body: "When a change is approved, the teams it affects get notified, without having to watch a channel.", wide: true, visual: "alert" },
  { icon: Building2, title: "Multi-tenant by design", body: "Each organisation's projects, people and decisions are isolated. Cross-org access is denied at every route." },
  { icon: Palette, title: "Your brand, your rules", body: "Set your brand colour and decide whether changes need reviewer sign-off before they go live.", wide: true, visual: "brand" },
];

const FAQS = [
  { q: "What file types can I upload?", a: "Plain text (.txt) and text-based PDFs up to 2 MB. Scanned PDFs without a text layer aren't supported yet." },
  { q: "How accurate is the AI comparison?", a: "Every change comes with a confidence level (certain, inferred or uncertain) and the verbatim evidence it was based on, so reviewers can check each one in seconds." },
  { q: "Who can see unapproved changes?", a: "Designers, reviewers and admins. Marketing users only ever see changes after a reviewer has approved them." },
  { q: "Can I re-run a comparison?", a: "Yes. Pick any two versions of a project and run it again. If a run fails, you can retry it from the diff page." },
  { q: "Is our data shared between organisations?", a: "No. Every query is scoped to your organisation, and requests for another organisation's projects are rejected." },
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function LoginPage() {
  const [open, setOpen] = React.useState(false);

  // Someone bounced here from a protected page: open the sign-in dialog straight away.
  React.useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.has("callbackUrl") || sp.has("signin")) setOpen(true);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0a0a0b]">
      {/* Hero canvas */}
      <div className="absolute inset-x-0 top-0 h-[100svh] min-h-[640px]">
        <SmokeBackground />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0a0a0b]" />
      </div>

      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/[0.07] bg-[#060607]/75 backdrop-blur-xl backdrop-saturate-150">
        <div className="relative mx-auto flex h-16 max-w-[1240px] items-center justify-between px-6 lg:px-10">
          <a href="#top" className="flex items-center gap-2.5">
            <LogoMark />
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">Change Desk</span>
          </a>
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 text-[14px] text-ink-muted md:flex">
            {[
              ["#how", "How it works"],
              ["#features", "Features"],
              ["#faq", "FAQ"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/[0.06] hover:text-ink"
              >
                {label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="btn-orbit cursor-pointer rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-black transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
          >
            Sign in
          </button>
        </div>
      </header>

      {/* Hero */}
      <main id="top" className="relative z-10">
        <section className="mx-auto flex min-h-[100svh] max-w-[1100px] flex-col items-center justify-center px-6 pb-24 pt-32 text-center">
          <FadeInStagger stagger={0.1} delay={0.1}>
            <FadeInItem>
              <h1 className="text-[44px] leading-[1.02] tracking-[-0.05em] sm:text-[68px] lg:text-[88px]">
                <span className="block font-light text-white">Every change, reviewed.</span>
                <span className="block bg-gradient-to-b from-white/80 to-white/40 bg-clip-text font-medium text-transparent">
                  Before it ships.
                </span>
              </h1>
            </FadeInItem>
            <FadeInItem>
              <p className="mx-auto mt-8 max-w-[580px] text-[17px] leading-[1.6] text-ink-muted sm:text-[19px]">
                Upload a revised brief and get a structured list of{" "}
                <span className="text-ink">what changed, with evidence</span>. Your reviewers sign off,
                and <span className="text-ink">the right teams hear about it</span>.
              </p>
            </FadeInItem>
            <FadeInItem>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  className="group inline-flex h-[52px] cursor-pointer items-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-black shadow-[0_8px_30px_-8px_rgba(255,255,255,0.35)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
                >
                  Sign in
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
                <a
                  href="#how"
                  className="inline-flex h-[52px] items-center rounded-full border border-white/15 bg-white/[0.04] px-7 text-[15px] font-medium text-ink backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/[0.08]"
                >
                  How it works
                </a>
              </div>
            </FadeInItem>
          </FadeInStagger>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-[1100px] scroll-mt-24 px-6 pb-28">
          <p className="text-center font-mono text-[12px] uppercase tracking-[0.14em] text-ink-subtle">
            How it works
          </p>
          <h2 className="mx-auto mt-4 max-w-xl text-center text-[32px] font-medium leading-tight tracking-[-0.035em] text-white sm:text-[40px]">
            From a new brief to a cleared change.
          </h2>
          <FadeIn className="relative mt-14">
            {/* pipeline connector running behind the cards, visible in the gaps */}
            <div aria-hidden className="absolute left-[12%] right-[12%] top-[52px] hidden h-px overflow-hidden bg-white/[0.08] lg:block">
              <span className="flow-light absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent" />
            </div>
            <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s) => (
                <li key={s.n}>
                  <GlowCard className="h-full p-6">
                    <div className="flex items-center justify-between">
                      <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.09] to-white/[0.02] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_8px_24px_-10px_rgba(0,0,0,0.8)]">
                        <s.icon className="h-6 w-6" strokeWidth={1.5} />
                      </span>
                      <span className="font-mono text-[13px] text-ink-subtle">{s.n}</span>
                    </div>
                    <h3 className="mt-7 text-[18px] font-medium tracking-[-0.02em] text-white">{s.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">{s.body}</p>
                  </GlowCard>
                </li>
              ))}
            </ol>
          </FadeIn>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-[1100px] scroll-mt-24 px-6 pb-28">
          <p className="text-center font-mono text-[12px] uppercase tracking-[0.14em] text-ink-subtle">Features</p>
          <h2 className="mx-auto mt-4 max-w-xl text-center text-[32px] font-medium leading-tight tracking-[-0.035em] text-white sm:text-[40px]">
            Built for teams that can&rsquo;t afford a missed change.
          </h2>
          <FadeIn className="mt-14 grid gap-4 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <GlowCard key={f.title} className={cn("flex flex-col p-7", f.wide && "lg:col-span-2")}>
                <div className={cn("flex h-full gap-8", f.wide ? "flex-col md:flex-row md:items-center" : "flex-col")}>
                  <div className="min-w-0 flex-1">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.09] to-white/[0.02] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                      <f.icon className="h-5 w-5" strokeWidth={1.6} />
                    </span>
                    <h3 className="mt-6 text-[18px] font-medium tracking-[-0.02em] text-white">{f.title}</h3>
                    <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-ink-muted">{f.body}</p>
                  </div>
                  {f.visual && (
                    <div className="w-full md:w-[46%] md:shrink-0">
                      <FeatureVisual kind={f.visual} />
                    </div>
                  )}
                </div>
              </GlowCard>
            ))}
          </FadeIn>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-[760px] scroll-mt-24 px-6 pb-12">
          <p className="text-center font-mono text-[12px] uppercase tracking-[0.14em] text-ink-subtle">FAQ</p>
          <h2 className="mt-4 text-center text-[32px] font-medium leading-tight tracking-[-0.035em] text-white sm:text-[40px]">
            Before you ask
          </h2>
          <div className="mt-12 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {FAQS.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex items-center justify-between gap-6 py-5 text-[16px] font-medium text-ink transition-colors hover:text-white">
                  {f.q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-ink-subtle transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <p className="-mt-1 pb-5 pr-10 text-[15px] leading-relaxed text-ink-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
        {/* Closing CTA with smoke rising into the footer */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 rotate-180">
            <SmokeBackground />
          </div>
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0a0a0b] to-transparent" />
          <FadeIn className="relative mx-auto flex max-w-[900px] flex-col items-center px-6 pb-32 pt-40 text-center">
            <h2 className="text-[40px] leading-[1.05] tracking-[-0.045em] sm:text-[60px]">
              <span className="block font-light text-white">Stop chasing revisions.</span>
              <span className="block bg-gradient-to-b from-white/80 to-white/40 bg-clip-text font-medium text-transparent">
                Start approving them.
              </span>
            </h2>
            <p className="mt-6 max-w-[520px] text-[17px] leading-relaxed text-ink-muted">
              Every brief, every change and every decision, in one place your whole team can trust.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="btn-orbit group inline-flex h-[52px] cursor-pointer items-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-black shadow-[0_8px_30px_-8px_rgba(255,255,255,0.35)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
              >
                Sign in
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <a
                href="#how"
                className="inline-flex h-[52px] items-center rounded-full border border-white/15 bg-white/[0.04] px-7 text-[15px] font-medium text-ink backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/[0.08]"
              >
                How it works
              </a>
            </div>
          </FadeIn>
        </section>
      </main>

      <Footer onSignIn={() => setOpen(true)} />

      <SignInDialog open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

function SignInDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("demo1234");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password");
      return;
    }
    const cb = new URLSearchParams(window.location.search).get("callbackUrl");
    router.push(cb && cb.startsWith("/") ? cb : "/dashboard");
    router.refresh();
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto px-4 py-10 sm:items-center">
          <motion.div
            aria-hidden
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="signin-title"
            className="relative w-full max-w-[448px]"
            initial={{ opacity: 0, y: 16, scale: 0.97, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15 } }}
            transition={{ duration: 0.45, ease }}
          >
            <EdgeBeam radius={16} duration={5}>
              <div className="relative rounded-2xl border border-white/10 bg-[#0e0e10]/95 p-7 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)]">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-colors hover:bg-white/[0.06] hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>

                <LogoMark />
                <h2 id="signin-title" className="mt-5 text-[22px] font-semibold tracking-[-0.03em] text-ink">
                  Sign in to Change Desk
                </h2>
                <p className="mt-1 text-[14px] text-ink-muted">Use your work email, or pick a demo account.</p>

                <form onSubmit={submit} className="mt-6 space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      autoFocus
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      className="h-10"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="group flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white text-[14px] font-semibold text-black transition-[transform,opacity] duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
                  >
                    {loading ? "Signing in" : "Continue"}
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    )}
                  </button>

                  <AnimatePresence>
                    {error && (
                      <motion.p
                        role="alert"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-xs text-[#ff8b8b]"
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </form>

                <div className="my-6 flex items-center gap-3">
                  <div className="hairline" />
                  <span className="shrink-0 text-[12px] text-ink-subtle">Demo accounts</span>
                  <div className="hairline" />
                </div>

                <div className="space-y-3">
                  {DEMO_ORGS.map((o) => (
                    <div key={o.org} className="flex items-center gap-3">
                      <span className="w-11 shrink-0 text-[12px] font-medium text-ink-subtle">{o.org}</span>
                      <div className="flex flex-wrap gap-1.5">
                        {o.roles.map((r) => {
                          const addr = `${r.toLowerCase()}@${o.domain}`;
                          const selected = email === addr;
                          return (
                            <button
                              key={addr}
                              type="button"
                              onClick={() => setEmail(addr)}
                              aria-pressed={selected}
                              title={addr}
                              className={cn(
                                "h-8 cursor-pointer rounded-full border px-2.5 text-[12.5px] font-medium transition-colors duration-150",
                                selected
                                  ? "border-white bg-white text-black"
                                  : "border-white/10 bg-white/[0.03] text-ink-muted hover:border-white/20 hover:text-ink",
                              )}
                            >
                              {r}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-[12px] text-ink-subtle">
                  All demo accounts use{" "}
                  <code className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
                    demo1234
                  </code>
                </p>
              </div>
            </EdgeBeam>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Footer({ onSignIn }: { onSignIn: () => void }) {
  const link = "text-[15px] text-ink-muted transition-colors hover:text-white";
  return (
    <footer className="relative z-10 overflow-hidden border-t border-white/[0.07] bg-[#060607]">
      {/* light flowing along the top edge */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden">
        <span className="flow-light absolute inset-y-0 w-[35%] bg-gradient-to-r from-transparent via-white to-transparent" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16 overflow-hidden">
        <span className="flow-light absolute -top-8 h-16 w-[35%] rounded-full bg-white/[0.07] blur-2xl" />
      </div>
      <div className="mx-auto grid max-w-[1100px] gap-12 px-6 pb-10 pt-20 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="text-[20px] font-semibold tracking-[-0.02em] text-ink">Change Desk</span>
          </div>
          <p className="mt-5 max-w-sm text-[17px] leading-relaxed text-ink-muted">
            Track every revision to a project brief, review what changed, and keep every team working from
            the approved version.
          </p>
        </div>
        <div>
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-ink-subtle">Product</p>
          <ul className="mt-5 space-y-3">
            <li><a href="#how" className={link}>How it works</a></li>
            <li><a href="#features" className={link}>Features</a></li>
            <li><a href="#faq" className={link}>FAQ</a></li>
            <li>
              <button type="button" onClick={onSignIn} className={cn(link, "cursor-pointer")}>
                Sign in
              </button>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-ink-subtle">Workspace</p>
          <ul className="mt-5 space-y-3">
            <li><a href="/dashboard" className={link}>Dashboard</a></li>
            <li><a href="/review" className={link}>Review queue</a></li>
            <li><a href="/approved" className={link}>Approved changes</a></li>
            <li><a href="/alerts" className={link}>Alerts</a></li>
          </ul>
        </div>
      </div>
      <p className="px-6 pb-6 text-center text-[13px] text-ink-subtle">
        &copy; {new Date().getFullYear()} Change Desk &middot; AI-assisted change management for project briefs
      </p>
      {/* oversized faded wordmark */}
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <p className="translate-y-[22%] whitespace-nowrap text-center text-[14.5vw] font-bold leading-none tracking-[-0.06em] text-transparent [-webkit-background-clip:text] [background-clip:text] [background-image:linear-gradient(to_bottom,rgba(255,255,255,0.07),rgba(255,255,255,0.01))]">
          Change Desk
        </p>
      </div>
    </footer>
  );
}

/** Card with a white cursor spotlight and a border highlight that follows the pointer. */
function GlowCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <div
      onMouseMove={onMove}
      style={{ ["--brand-ink" as string]: "#ffffff" } as React.CSSProperties}
      className={cn(
        "spotlight relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#121214] to-[#0b0b0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white/[0.14]",
        className,
      )}
    >
      <div className="relative z-[2] h-full">{children}</div>
    </div>
  );
}

/** Small, illustrative UI fragments for the wide feature cards. */
function FeatureVisual({ kind }: { kind: "evidence" | "alert" | "brand" }) {
  const shell = "rounded-xl border border-white/[0.08] bg-black/40 p-4 font-sans shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]";
  if (kind === "evidence") {
    return (
      <div className={shell}>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[12px] text-ink-muted">handover_date</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-[#6fd3a0]">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> Certain
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2 text-[14px]">
          <span className="text-ink-subtle line-through">Q3 2026</span>
          <ArrowRight className="h-3.5 w-3.5 text-ink-subtle" />
          <span className="font-medium text-white">Q1 2027</span>
        </div>
        <blockquote className="mt-3 border-l-2 border-white/15 pl-3 text-[12.5px] italic leading-relaxed text-ink-muted">
          &ldquo;Handover is now expected in the first quarter of 2027.&rdquo;
        </blockquote>
      </div>
    );
  }
  if (kind === "alert") {
    return (
      <div className="space-y-2">
        {[
          { dept: "Marketing", text: "handover_date approved", fresh: true },
          { dept: "Sales", text: "unit_count approved", fresh: false },
        ].map((a) => (
          <div key={a.text} className={cn(shell, "flex items-center gap-3 p-3", !a.fresh && "opacity-50")}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white">
              <Bell className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] text-white">{a.text}</span>
              <span className="block text-[11.5px] text-ink-subtle">{a.dept}</span>
            </span>
            {a.fresh && <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={shell}>
      <p className="text-[12px] text-ink-subtle">Brand colour</p>
      <div className="mt-2.5 flex gap-2">
        {["#5e6ad2", "#0f766e", "#b45309", "#be185d", "#f4f4f5"].map((c, i) => (
          <span
            key={c}
            className={cn("h-7 w-7 rounded-full border border-white/10", i === 0 && "ring-2 ring-white ring-offset-2 ring-offset-black")}
            style={{ background: c }}
          />
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
        <span className="text-[13px] text-ink">Require reviewer approval</span>
        <span className="flex h-5 w-9 items-center rounded-full bg-white p-0.5">
          <span className="ml-auto h-4 w-4 rounded-full bg-black" />
        </span>
      </div>
    </div>
  );
}

function LogoMark() {
  // Two offset squares: a "before" and an "after" version
  return (
    <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-white">
      <rect x="3" y="3" width="12" height="12" rx="2.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.75" />
      <rect x="9" y="9" width="12" height="12" rx="2.5" fill="currentColor" />
    </svg>
  );
}
