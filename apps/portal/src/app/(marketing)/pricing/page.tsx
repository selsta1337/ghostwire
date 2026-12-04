import Link from "next/link";
import { PRICING_TIERS } from "@/config/pricing";

export default function PricingPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16 space-y-14">
      <header className="space-y-4 max-w-3xl">
        <div className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-300">PRICING &amp; FEE TRANSPARENCY</div>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">Configurable infrastructure tiers with explicit fee separation.</h1>
        <p className="text-base text-slate-400 leading-relaxed">
          GhostWire separates platform orchestration fees from pass-through blockchain network fees and third-party facilitator charges.
        </p>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {PRICING_TIERS.map((tier) => (
          <div key={tier.id} className={`rounded-2xl border p-7 flex flex-col justify-between space-y-6 ${tier.highlighted ? "border-[#7C3AED] bg-[#0C0E14]" : "border-white/10 bg-[#0C0E14]/70"}`}>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono tracking-[0.18em] text-cyan-300">{tier.name}</span>
                {tier.highlighted && <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-[#7C3AED]/20 text-violet-300">PRODUCTION</span>}
              </div>
              <div className="text-xl font-mono font-semibold text-white">{tier.monthlyPriceLabel}</div>
              <p className="text-xs text-slate-400 leading-relaxed">{tier.audience}</p>
              <div className="space-y-2 pt-3 border-t border-white/[0.08] text-xs text-slate-300">
                <div>API Allowance: {tier.apiAllowance}</div>
                <div>Agent Limit: {tier.agentLimit}</div>
                <div>Settlement Schedule: {tier.settlementFeeLabel}</div>
              </div>
              <ul className="space-y-2 pt-3 border-t border-white/[0.08] text-xs text-slate-400">
                {tier.features.map((f) => <li key={f}>• {f}</li>)}
              </ul>
            </div>
            <Link href={tier.ctaHref} className="w-full text-center px-4 py-3 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white transition">
              {tier.ctaLabel}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
