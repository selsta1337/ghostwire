"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GhostWireLogo } from "@/components/ui/BrandMark";
import { APP_SIDEBAR_GROUPS } from "@/config/routes";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#050507] text-white flex">
      <aside className={`border-r border-white/[0.08] bg-[#0C0E14] transition-all duration-200 flex flex-col justify-between shrink-0 ${collapsed ? "w-20" : "w-68"}`}>
        <div className="p-4 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <Link href="/"><GhostWireLogo compact /></Link>
            <button type="button" onClick={() => setCollapsed((c) => !c)} aria-label="Toggle sidebar" className="px-2 py-1 rounded border border-white/10 text-[10px] font-mono text-slate-400 hover:text-white">
              {collapsed ? "»" : "«"}
            </button>
          </div>
          {APP_SIDEBAR_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed && <div className="px-2 text-[10px] font-mono tracking-[0.18em] text-slate-500">{group.label}</div>}
              {group.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link key={item.href} href={item.href} title={item.label} className={`block rounded-lg px-3 py-2 text-xs transition ${active ? "bg-[#7C3AED]/20 text-white font-semibold border border-[#7C3AED]/40" : "text-slate-400 hover:text-white hover:bg-white/[0.04]"}`}>
                    {collapsed ? item.label.slice(0, 2).toUpperCase() : item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-white/[0.08] text-[11px] font-mono text-slate-500">
          <Link href="/docs" className="hover:text-cyan-300">{collapsed ? "DOCS" : "API DOCS & SDK →"}</Link>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-white/[0.08] bg-[#050507]/90 px-6 flex items-center justify-between gap-4">
          <div className="text-xs font-mono text-slate-400 truncate">{pathname}</div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => window.dispatchEvent(new Event("gw:open-command-palette"))} className="px-3 py-1.5 rounded-lg border border-white/12 text-xs font-mono text-slate-300 hover:text-white">Search ⌘K</button>
            <Link href="/" className="px-3 py-1.5 rounded-lg border border-white/12 text-xs text-slate-300 hover:text-white">Public Site</Link>
          </div>
        </header>
        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
