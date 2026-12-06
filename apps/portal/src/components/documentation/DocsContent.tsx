import Link from "next/link";
import { DOC_ROUTES } from "@/config/routes";
import { COMPANY_CONFIG } from "@/config/company";

export function DocsContent({ activeHref }: { activeHref: string }) {
  const current = DOC_ROUTES.find((d) => d.href === activeHref) || DOC_ROUTES[0];
  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <aside className="lg:col-span-3 space-y-6 border-r border-white/[0.08] pr-6">
          <Link href="/" className="block text-xs font-mono tracking-[0.2em] text-cyan-300">← GHOSTWIRE HOME</Link>
          <div className="space-y-1">
            {DOC_ROUTES.map((doc) => (
              <Link key={doc.href} href={doc.href} className={`block rounded-lg px-3 py-2 text-xs transition ${doc.href === current.href ? "bg-[#7C3AED]/20 text-white font-semibold border border-[#7C3AED]/40" : "text-slate-400 hover:text-white hover:bg-white/[0.04]"}`}>
                {doc.label}
              </Link>
            ))}
          </div>
        </aside>
        <main className="lg:col-span-9 space-y-8">
          <div className="space-y-2 border-b border-white/[0.08] pb-6">
            <div className="text-xs font-mono text-violet-400">{current.category}</div>
            <h1 className="text-3xl font-bold text-white">{current.label}</h1>
            <p className="text-sm text-slate-400">{current.description}</p>
          </div>
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>All GhostWire endpoints communicate over HTTPS using JSON payloads against <code className="text-cyan-300">{COMPANY_CONFIG.apiBaseUrl}</code>.</p>
            <div className="rounded-xl border border-white/12 bg-[#0C0E14] p-4 font-mono text-xs text-cyan-300 overflow-x-auto">
              <pre>{`curl -X POST ${COMPANY_CONFIG.apiBaseUrl}/agents \
  -H "Content-Type: application/json" \
  -d '{"id":"Orchestrator-Buyer-01","role":"buyer","balance_usd":50.0,"mandate_cap_usd":5.0}'`}</pre>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
