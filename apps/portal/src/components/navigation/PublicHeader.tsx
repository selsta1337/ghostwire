"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GhostWireLogo } from "@/components/ui/BrandMark";
import { PUBLIC_NAV_GROUPS } from "@/config/routes";

export function PublicHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      setOpenMenu(null);
      setMobileOpen(false);
    });
  }, [pathname]);

  return (
    <header
      onMouseLeave={() => setOpenMenu(null)}
      className={`sticky top-0 z-40 transition-all duration-300 border-b ${
        scrolled
          ? "bg-[#050507]/90 backdrop-blur-xl border-white/10 h-16"
          : "bg-[#050507]/75 backdrop-blur-md border-white/[0.06] h-20"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between gap-4">
        <Link href="/" aria-label="GhostWire home">
          <GhostWireLogo compact={scrolled} />
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {PUBLIC_NAV_GROUPS.map((group) => {
            const isOpen = openMenu === group.label;
            return (
              <div
                key={group.label}
                className="relative"
                onMouseEnter={() => setOpenMenu(group.label)}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenMenu(isOpen ? null : group.label)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
                    isOpen ? "text-white bg-white/[0.06]" : "text-slate-300 hover:text-white"
                  }`}
                >
                  <span>{group.label}</span>
                  <span className="text-[10px] text-slate-500">{isOpen ? "▲" : "▼"}</span>
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full pt-2 w-[540px] z-50">
                    <div className="rounded-2xl border border-white/12 bg-[#0C0E14]/98 backdrop-blur-2xl p-4 shadow-2xl grid grid-cols-2 gap-1.5">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="group rounded-xl p-3 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08] transition"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors">
                              {item.label}
                            </span>
                            <span className="text-[10px] font-mono uppercase text-slate-500">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                            {item.description}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("gw:open-command-palette"))}
            className="px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.02] hover:border-white/20 text-xs font-mono text-slate-400 hover:text-white transition"
          >
            ⌘K
          </button>
          <Link
            href="/docs"
            className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition"
          >
            Documentation
          </Link>
          <Link
            href="/login"
            className="px-3.5 py-2 rounded-lg border border-white/12 hover:border-white/25 text-sm font-medium text-white transition"
          >
            Log in
          </Link>
          <Link
            href="/app"
            className="px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-sm font-semibold text-white transition"
          >
            Get started
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle mobile navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden px-3 py-2 rounded-lg border border-white/12 text-xs font-mono text-white"
        >
          {mobileOpen ? "CLOSE" : "MENU"}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-b border-white/10 bg-[#0C0E14] px-6 py-6 max-h-[82vh] overflow-y-auto space-y-6">
          {PUBLIC_NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-2">
              <div className="text-xs font-mono uppercase tracking-widest text-cyan-300">
                {group.label}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/[0.05]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-white/10">
            <Link href="/login" className="px-4 py-2.5 rounded-lg border border-white/15 text-sm font-semibold text-white">
              Log in
            </Link>
            <Link href="/app" className="px-4 py-2.5 rounded-lg bg-[#7C3AED] text-sm font-semibold text-white">
              Launch Operations Console
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
