"use client";

import Link from "next/link";
import { GhostWireLogo } from "@/components/ui/BrandMark";
import { COMPANY_CONFIG } from "@/config/company";
import { LEGAL_ROUTES, PUBLIC_NAV_GROUPS } from "@/config/routes";
import { openCookiePreferences } from "@/components/ui/CookieManager";

export function PublicFooter() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#050507] text-slate-400">
      <div className="max-w-7xl mx-auto px-6 py-16 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <GhostWireLogo />
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              {COMPANY_CONFIG.tagline} Deterministic identity, HTTP 402 payment authorization,
              programmable spend mandates, and verifiable settlement for autonomous intelligence.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/status"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.02] text-xs font-mono text-cyan-300 hover:border-cyan-400/40"
              >
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                <span>SYSTEM ONLINE (99.99%)</span>
              </Link>
              <button
                type="button"
                onClick={openCookiePreferences}
                className="px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.02] text-xs font-mono text-slate-300 hover:text-white"
              >
                Cookie Settings
              </button>
            </div>
          </div>

          {PUBLIC_NAV_GROUPS.slice(0, 3).map((group) => (
            <div key={group.label} className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-white">
                {group.label}
              </h3>
              <ul className="space-y-2 text-xs">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="hover:text-cyan-300 transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-white">
              Legal &amp; Governance
            </h3>
            <ul className="space-y-2 text-xs">
              {LEGAL_ROUTES.slice(0, 8).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-cyan-300 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1">
            <div className="font-semibold text-slate-400">
              © {new Date().getFullYear()} {COMPANY_CONFIG.legalEntityName}. All rights reserved.
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              Jurisdiction: {COMPANY_CONFIG.jurisdiction} • Reg #{COMPANY_CONFIG.registrationNumber} • Contact: {COMPANY_CONFIG.businessEmail}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/legal" className="hover:text-white">Legal Policies</Link>
            <Link href="/cookies" className="hover:text-white">Privacy Center</Link>
            <Link href="/contact" className="hover:text-white">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
