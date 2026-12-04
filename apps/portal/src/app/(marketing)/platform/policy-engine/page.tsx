import Link from "next/link";
import { PolicySimulator } from "@/components/payments/PolicySimulator";

export default function Page() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-16 space-y-12">
      <nav aria-label="Breadcrumb" className="text-xs font-mono text-slate-500 flex items-center gap-2">
        <Link href="/" className="hover:text-white">GHOSTWIRE</Link>
        <span>/</span>
        <span className="text-cyan-300">POLICY ENGINE</span>
      </nav>
      <header className="space-y-4 max-w-3xl">
        <div className="text-xs font-mono uppercase tracking-[0.2em] text-violet-400">POLICY ENGINE</div>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">Programmable Spending Mandates & Risk Controls</h1>
        <p className="text-base sm:text-lg text-slate-400 leading-relaxed">Enforce transaction ceilings, daily velocity caps, approved networks, and human escalation gates.</p>
      </header>
      <PolicySimulator />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl border border-white/10 bg-[#0C0E14] p-6 space-y-2">
          <div className="text-xs font-mono text-cyan-300">01 / DETERMINISM</div>
          <h2 className="text-base font-semibold text-white">Policy-Enforced Execution</h2>
          <p className="text-sm text-slate-400">Every autonomous request is evaluated against cryptographic spend caps and counterparty rules prior to escrow lock.</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#0C0E14] p-6 space-y-2">
          <div className="text-xs font-mono text-cyan-300">02 / VERIFIABILITY</div>
          <h2 className="text-base font-semibold text-white">HMAC-SHA256 Audit Chain</h2>
          <p className="text-sm text-slate-400">State transitions are recorded in an append-only cryptographic chain verifiable via the GhostWire ledger endpoint.</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#0C0E14] p-6 space-y-2">
          <div className="text-xs font-mono text-cyan-300">03 / INTEROPERABILITY</div>
          <h2 className="text-base font-semibold text-white">HTTP-Native Clearing</h2>
          <p className="text-sm text-slate-400">Standard JSON and HTTP 402 semantics connect any agent framework without bespoke wallet plugins.</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-white/[0.08]">
        <Link href="/app" className="px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white">Open Operations Console</Link>
        <Link href="/docs" className="px-5 py-2.5 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:text-white">Read Technical Documentation</Link>
      </div>
    </div>
  );
}
