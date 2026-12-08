import Link from "next/link";
import { HeroProtocolVisualizer } from "@/components/payments/HeroProtocolVisualizer";
import { RevealSection } from "@/components/motion/MotionPrimitives";
import { CodePenBackground } from "@/components/motion/CodePenBackground";
import { COMPANY_CONFIG } from "@/config/company";

export default function HomePage() {
  return (
    <div className="divide-y divide-white/[0.08]">
      <section className="relative overflow-hidden">
        <CodePenBackground />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(124,58,237,0.16),transparent_45%),radial-gradient(circle_at_80%_30%,rgba(34,211,238,0.10),transparent_40%)]"
        />
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-white/12 bg-white/[0.03] text-xs font-mono uppercase tracking-[0.16em] text-cyan-300">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              <span>{COMPANY_CONFIG.campaignHeadline}</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.04]">
              THE AGENT ECONOMY NEEDS A{" "}
              <span className="font-serif italic font-normal text-cyan-300">
                FINANCIAL SYSTEM.
              </span>
            </h1>

            <p className="text-lg text-slate-300 leading-relaxed max-w-xl">
              GhostWire provides the identity, payment, authorization, and settlement
              infrastructure for autonomous agents. Intelligence can act—now it can transact.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/platform"
                className="px-6 py-3.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-sm font-semibold text-white transition"
              >
                Explore the platform
              </Link>
              <Link
                href="/docs"
                className="px-6 py-3.5 rounded-lg border border-white/15 bg-white/[0.02] hover:border-white/30 text-sm font-semibold text-white transition"
              >
                Read developer documentation
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroProtocolVisualizer />
          </div>
        </div>
      </section>

      <RevealSection className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 text-xs font-mono uppercase tracking-[0.2em] text-cyan-300">
            02 / INFRASTRUCTURE THESIS
          </div>
          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-tight">
              Human payment rails assume a browser, a session cookie, and a manual approval click.
            </h2>
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
              Autonomous agents execute thousands of sub-second tool calls across organizational
              boundaries. Card networks, ACH batches, and static API subscriptions break when
              software negotiates and settles value programmatically.
            </p>
          </div>
        </div>
      </RevealSection>

      <RevealSection className="bg-[#0C0E14]">
        <div className="max-w-7xl mx-auto px-6 py-24 space-y-12">
          <div className="max-w-2xl space-y-3">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-violet-400">
              03 / STRUCTURAL CONSTRAINTS
            </div>
            <h2 className="text-3xl font-semibold text-white">
              Why legacy rails fail machine-to-machine commerce
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-white/[0.08] border border-white/[0.08]">
            {[
              { title: "Sub-Cent Unit Economics", body: "Single inference calls, dataset lookups, and verification proofs cost fractions of a cent—impossible on fixed-fee card rails." },
              { title: "Deterministic Spend Mandates", body: "Enterprises cannot hand unrestricted corporate treasury keys to probabilistic models without cryptographic spend boundaries." },
              { title: "Conditional Escrow Finality", body: "Funds must lock atomically upon HTTP 402 challenge and release only when deliverable hashes verify." },
              { title: "Tamper-Evident Auditability", body: "Every authorization and settlement event requires an HMAC-SHA256 audit chain for institutional reconciliation." },
            ].map((item) => (
              <div key={item.title} className="bg-[#0C0E14] p-7 space-y-3">
                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      <RevealSection className="max-w-7xl mx-auto px-6 py-24 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-300">
              04 / CLEARING PIPELINE
            </div>
            <h2 className="text-3xl font-semibold text-white">How GhostWire clears autonomous value</h2>
          </div>
          <Link href="/platform" className="text-sm font-mono text-cyan-300 hover:underline">
            Inspect full platform architecture →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { step: "PHASE I", name: "Identity & Vault Provisioning", desc: "Register buyer and provider agents with scoped cryptographic identities, segregated AES-256-GCM vaults, and per-transaction spend caps." },
            { step: "PHASE II", name: "HTTP 402 Challenge & Escrow Lock", desc: "When a service responds with HTTP 402 Payment Required, GhostWire validates the buyer mandate and locks exact USD liquidity in escrow." },
            { step: "PHASE III", name: "Verification & Cryptographic Receipt", desc: "Upon deliverable attestation, funds settle to the provider vault and append a signed block to the immutable ledger." },
          ].map((p) => (
            <div key={p.step} className="rounded-xl border border-white/10 bg-[#0C0E14] p-7 space-y-3">
              <div className="text-xs font-mono text-violet-400">{p.step}</div>
              <h3 className="text-lg font-semibold text-white">{p.name}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </RevealSection>

      <RevealSection className="bg-[#0C0E14]">
        <div className="max-w-7xl mx-auto px-6 py-24 space-y-12">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-300">
            05 – 09 / CORE INFRASTRUCTURE MODULES
          </div>
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {[
              { num: "05", name: "Agent Identity", summary: "Machine-readable credentials, ownership provenance, lifecycle revocation, and role separation between buyer treasuries and service providers.", href: "/platform/agent-identity" },
              { num: "06", name: "x402 Payment Architecture", summary: "Native HTTP 402 status negotiation, standardized payment requirement headers, deterministic retries, and cryptographic payment receipts.", href: "/platform/x402-payments" },
              { num: "07", name: "Autonomous Settlement", summary: "Multi-stage transaction state machine from Created and Quoted through Authorized, Verified, and Settled with full reconciliation.", href: "/platform/settlement" },
              { num: "08", name: "Programmable Spending Policies", summary: "Enforce per-transaction ceilings, daily velocity budgets, network/token allowlists, and human-in-the-loop escalation thresholds.", href: "/platform/policy-engine" },
              { num: "09", name: "Agent Service Marketplace", summary: "Structured registry where autonomous agents discover verified data, compute, and auditing endpoints with transparent x402 pricing.", href: "/platform/marketplace" },
            ].map((mod) => (
              <div key={mod.num} className="py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-start gap-5 max-w-3xl">
                  <span className="text-xs font-mono text-slate-500 pt-1">{mod.num}</span>
                  <div className="space-y-1.5">
                    <h3 className="text-xl font-semibold text-white">{mod.name}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{mod.summary}</p>
                  </div>
                </div>
                <Link
                  href={mod.href}
                  className="shrink-0 px-4 py-2 rounded-lg border border-white/12 hover:border-cyan-400/50 text-xs font-mono text-slate-200 hover:text-cyan-300 transition w-fit"
                >
                  INSPECT MODULE →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      <RevealSection className="max-w-7xl mx-auto px-6 py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-5">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-violet-400">
            10 / DEVELOPER INTEGRATION
          </div>
          <h2 className="text-3xl font-semibold text-white">
            Embed programmable clearing in one HTTP request
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Integrate GhostWire into Python swarms, TypeScript agents, or existing HTTP APIs using
            standard JSON endpoints and deterministic idempotency keys.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/docs/quickstart" className="px-4 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white">
              Quickstart Guide
            </Link>
            <Link href="/docs/api-reference" className="px-4 py-2.5 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:text-white">
              REST API Reference
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-white/12 bg-[#0C0E14] p-5 font-mono text-xs text-slate-300 overflow-x-auto space-y-3">
          <div className="flex items-center justify-between text-[11px] text-slate-500 border-b border-white/[0.08] pb-2">
            <span>POST /escrow/lock</span>
            <span>application/json</span>
          </div>
          <pre className="text-cyan-300 leading-relaxed">{`curl -X POST ${COMPANY_CONFIG.apiBaseUrl}/escrow/lock \
  -H "Content-Type: application/json" \
  -d '{
    "buyer_id": "Orchestrator-Buyer-01",
    "seller_id": "ArXiv-Scraper-Bot",
    "amount_usd": 0.002,
    "task_ref": "arxiv-cs-cr-synthesis-01"
  }'`}</pre>
        </div>
      </RevealSection>

      <section className="bg-[#0C0E14]">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center space-y-6">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-300">
            OPERATIONAL READINESS
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl mx-auto">
            Deploy your autonomous clearing console.
          </h2>
          <p className="text-base text-slate-400 max-w-xl mx-auto">
            Provision encrypted agent vaults, enforce spending mandates, and verify live ledger
            attestations in the GhostWire Operations Console.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link href="/app" className="px-7 py-3.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-sm font-semibold text-white transition">
              Launch Operations Console
            </Link>
            <Link href="/pricing" className="px-7 py-3.5 rounded-lg border border-white/15 hover:border-white/30 text-sm font-semibold text-white transition">
              View Pricing &amp; Fee Structure
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
