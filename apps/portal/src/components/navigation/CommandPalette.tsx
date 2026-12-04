"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_SEARCHABLE_ROUTES } from "@/config/routes";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    function onOpenEvent() {
      setOpen(true);
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("gw:open-command-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("gw:open-command-palette", onOpenEvent);
    };
  }, []);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matches = ALL_SEARCHABLE_ROUTES.filter((item) => {
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.href.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  }).slice(0, 12);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global command palette"
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-white/12 bg-[#0C0E14] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
          <span className="text-xs font-mono text-cyan-300">CMD</span>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search GhostWire routes, platform specs, docs, or console views..."
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-xs font-mono px-2 py-1 rounded border border-white/10 text-slate-400 hover:text-white"
          >
            ESC
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-white/[0.05]">
          {matches.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              No matching routes or documentation entries.
            </div>
          ) : (
            matches.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => {
                  setOpen(false);
                  setQuery("");
                  router.push(item.href);
                }}
                className="w-full text-left px-4 py-3 hover:bg-white/[0.04] flex items-center justify-between gap-4 transition"
              >
                <div>
                  <div className="text-sm font-medium text-white">{item.label}</div>
                  <div className="text-xs text-slate-400">{item.description}</div>
                </div>
                <span className="text-[11px] font-mono text-cyan-300 shrink-0">{item.href}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
