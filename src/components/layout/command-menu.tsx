"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, FolderOpen, Search } from "lucide-react";
import { Kbd } from "@/components/ui/kbd";
import { NAV_ICONS, type NavItem } from "./top-nav";
import { cn } from "@/lib/cn";

type Project = { id: string; name: string };

const CommandMenuContext = React.createContext<(open: boolean) => void>(() => {});

/** ⌘K / Ctrl+K palette for jumping between pages and projects. */
export function CommandMenuProvider({
  nav,
  projects,
  children,
}: {
  nav: NavItem[];
  projects: Project[];
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <CommandMenuContext.Provider value={setOpen}>
      {children}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[14vh]">
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              className="relative w-full max-w-[600px]"
              initial={{ opacity: 0, scale: 0.96, y: -8, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.98, y: -4, transition: { duration: 0.12 } }}
              transition={{ type: "spring", stiffness: 520, damping: 38 }}
            >
              <Command
                label="Command menu"
                loop
                onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
                className="overflow-hidden rounded-xl border border-border-strong bg-elevated shadow-float"
              >
                <div className="flex items-center gap-2.5 border-b border-border px-4">
                  <Search className="h-4 w-4 shrink-0 text-ink-subtle" />
                  <Command.Input
                    autoFocus
                    placeholder="Type a command or search…"
                    className="h-12 w-full bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-subtle"
                  />
                  <Kbd>Esc</Kbd>
                </div>
                <Command.List className="max-h-[360px] overflow-y-auto p-1.5 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-ink-subtle">
                  <Command.Empty className="py-10 text-center text-[13px] text-ink-muted">
                    No results found.
                  </Command.Empty>
                  <Command.Group heading="Navigation">
                    {nav.map((n) => {
                      const Icon = NAV_ICONS[n.icon];
                      return (
                        <Item key={n.href} onSelect={() => go(n.href)} value={`nav ${n.label}`}>
                          <Icon className="h-4 w-4 text-ink-subtle" strokeWidth={1.75} />
                          <span className="flex-1">Go to {n.label}</span>
                          {n.badge ? (
                            <span className="text-[11px] tabular-nums text-ink-subtle">{n.badge}</span>
                          ) : null}
                        </Item>
                      );
                    })}
                  </Command.Group>
                  {projects.length > 0 && (
                    <Command.Group heading="Projects">
                      {projects.map((p) => (
                        <Item key={p.id} onSelect={() => go(`/projects/${p.id}`)} value={`project ${p.name}`}>
                          <FolderOpen className="h-4 w-4 text-ink-subtle" strokeWidth={1.75} />
                          <span className="flex-1 truncate">{p.name}</span>
                        </Item>
                      ))}
                    </Command.Group>
                  )}
                </Command.List>
                <div className="flex items-center justify-end gap-3 border-t border-border px-3 py-2 text-[11px] text-ink-subtle">
                  <span className="flex items-center gap-1">
                    <Kbd>↑</Kbd>
                    <Kbd>↓</Kbd> navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <Kbd>↵</Kbd> open
                  </span>
                </div>
              </Command>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </CommandMenuContext.Provider>
  );
}

function Item({
  children,
  onSelect,
  value,
}: {
  children: React.ReactNode;
  onSelect: () => void;
  value: string;
}) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className={cn(
        "group flex h-10 cursor-pointer items-center gap-3 rounded-md px-2.5 text-[13px] text-ink-muted",
        "data-[selected=true]:bg-white/[0.06] data-[selected=true]:text-ink",
      )}
    >
      {children}
      <ArrowRight className="h-3.5 w-3.5 text-ink-subtle opacity-0 transition-all group-data-[selected=true]:translate-x-0.5 group-data-[selected=true]:opacity-100" />
    </Command.Item>
  );
}

/** Search-field-styled trigger that opens the palette. */
export function CommandMenuTrigger({ className, compact }: { className?: string; compact?: boolean }) {
  const setOpen = React.useContext(CommandMenuContext);
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Open command menu"
      className={cn(
        "group flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-white/[0.02] text-[14px] text-ink-subtle transition-colors hover:border-border-strong hover:bg-white/[0.04] hover:text-ink-muted",
        compact ? "h-9 w-9 justify-center" : "h-9 w-full px-3",
        className,
      )}
    >
      <Search className="h-4 w-4 shrink-0" />
      {!compact && (
        <>
          <span className="flex-1 text-left">Search…</span>
          <span className="flex items-center gap-0.5">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </span>
        </>
      )}
    </button>
  );
}
