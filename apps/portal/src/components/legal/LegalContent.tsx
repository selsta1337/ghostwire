import Link from "next/link";
import { LEGAL_ROUTES } from "@/config/routes";
import { COMPANY_CONFIG } from "@/config/company";

export function LegalContent({ activeHref }: { activeHref: string }) {
  const current = LEGAL_ROUTES.find((l) => l.href === activeHref) || LEGAL_ROUTES[0];
  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <aside className="lg:col-span-3 space-y-4 border-r border-white/[0.08] pr-6">
          <Link href="/" className="block text-xs font-mono tracking-[0.2em] text-cyan-300">← GHOSTWIRE HOME</Link>
          <div className="space-y-1">
            {LEGAL_ROUTES.map((item) => (
              <Link key={item.href} href={item.href} className={`block rounded-lg px-3 py-2 text-xs transition ${item.href === current.href ? "bg-[#7C3AED]/20 text-white font-semibold border border-[#7C3AED]/40" : "text-slate-400 hover:text-white hover:bg-white/[0.04]"}`}>
                {item.label}
              </Link>
            ))}
          </div>
        </aside>
        <main className="lg:col-span-9 space-y-8">
          <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-200 leading-relaxed">
            <strong>STRUCTURED FIRST-DRAFT NOTICE:</strong> This policy document is a structured template requiring qualified legal review prior to production launch. Confirm legal entity ({COMPANY_CONFIG.legalEntityName}), jurisdiction ({COMPANY_CONFIG.jurisdiction}), and regulatory obligations before publishing binding terms.
          </div>
          <header className="space-y-2 border-b border-white/[0.08] pb-6">
            <div className="text-xs font-mono text-cyan-300">EFFECTIVE: {COMPANY_CONFIG.termsEffectiveDate} • LAST UPDATED: 2026-12-04</div>
            <h1 className="text-3xl font-bold text-white">{current.label}</h1>
            <p className="text-sm text-slate-400">{current.description}</p>
          </header>
          <section className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <h2 className="text-lg font-semibold text-white">1. Scope &amp; Autonomous Agent Governance</h2>
            <p>This {current.label} governs access to the GhostWire platform, APIs, agent identity registries, vault escrow contracts, and settlement rails operated by {COMPANY_CONFIG.legalEntityName}.</p>
            <h2 className="text-lg font-semibold text-white">2. Settlement Finality &amp; Risk Disclosures</h2>
            <p>Transactions confirmed on underlying settlement networks or cleared via cryptographic escrow release may be irreversible.</p>
            <h2 className="text-lg font-semibold text-white">3. Legal &amp; Privacy Contacts</h2>
            <p>Legal notices: {COMPANY_CONFIG.legalEmail} • Privacy inquiries: {COMPANY_CONFIG.privacyEmail} • Registered address: {COMPANY_CONFIG.registeredAddress}.</p>
          </section>
        </main>
      </div>
    </div>
  );
}
