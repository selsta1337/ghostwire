"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { COMPANY_CONFIG } from "@/config/company";

interface Agent {
  id: string;
  role: string;
  balance_usd: number;
  locked_usd: number;
  mandate_cap_usd: number;
}

interface Escrow {
  id: string;
  buyer_id: string;
  seller_id: string;
  amount_usd: number;
  task_ref: string;
  status: string;
  created_at: string;
}

interface ChainAudit {
  valid: boolean;
  blocks: number;
  head_hash: string;
}

export function LiveClearingConsole({ sectionTitle }: { sectionTitle: string }) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [escrows, setEscrows] = useState<Escrow[]>([]);
  const [audit, setAudit] = useState<ChainAudit | null>(null);
  const [status, setStatus] = useState("Synchronizing clearinghouse telemetry...");
  const [buyerId, setBuyerId] = useState("Orchestrator-Buyer-01");
  const [sellerId, setSellerId] = useState("ArXiv-Scraper-Bot");
  const [amount, setAmount] = useState("0.002");
  const [taskRef, setTaskRef] = useState("arxiv-cs-cr-synthesis-01");

  const loadTelemetry = useCallback(async () => {
    try {
      const [aRes, eRes, vRes] = await Promise.all([
        fetch(`${COMPANY_CONFIG.apiBaseUrl}/agents`),
        fetch(`${COMPANY_CONFIG.apiBaseUrl}/escrows`),
        fetch(`${COMPANY_CONFIG.apiBaseUrl}/ledger/verify`),
      ]);
      if (aRes.ok) setAgents((await aRes.json()) as Agent[]);
      if (eRes.ok) setEscrows((await eRes.json()) as Escrow[]);
      if (vRes.ok) setAudit((await vRes.json()) as ChainAudit);
      setStatus("Connected to live settlement node");
    } catch {
      setStatus("Awaiting backend node wake-up");
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => { void loadTelemetry(); });
  }, [loadTelemetry]);

  async function seedSwarm() {
    const presets = [
      { id: "Orchestrator-Buyer-01", role: "buyer", balance_usd: 50.0, mandate_cap_usd: 5.0 },
      { id: "ArXiv-Scraper-Bot", role: "provider", balance_usd: 0.0, mandate_cap_usd: 5.0 },
      { id: "Security-Auditor-Bot", role: "provider", balance_usd: 0.0, mandate_cap_usd: 5.0 },
    ];
    for (const p of presets) {
      await fetch(`${COMPANY_CONFIG.apiBaseUrl}/agents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
    }
    setStatus("Provisioned 3-agent swarm vaults");
    await loadTelemetry();
  }

  async function lockEscrow(e: FormEvent) {
    e.preventDefault();
    const res = await fetch(`${COMPANY_CONFIG.apiBaseUrl}/escrow/lock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        buyer_id: buyerId.trim(),
        seller_id: sellerId.trim(),
        amount_usd: Number(amount),
        task_ref: taskRef.trim(),
      }),
    });
    if (res.ok) {
      setStatus(`Locked $${amount} in encrypted escrow`);
      await loadTelemetry();
    } else {
      setStatus("Escrow lock rejected by mandate policy");
    }
  }

  async function releaseEscrow(id: string) {
    const res = await fetch(`${COMPANY_CONFIG.apiBaseUrl}/escrow/${id}/release`, { method: "POST" });
    if (res.ok) {
      setStatus(`Settled escrow ${id.slice(0, 8)}`);
      await loadTelemetry();
    }
  }

  const totalReserves = agents.reduce((acc, a) => acc + a.balance_usd, 0);
  const totalLocked = agents.reduce((acc, a) => acc + a.locked_usd, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="text-xs font-mono text-cyan-300">{status}</div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">{sectionTitle}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={() => void seedSwarm()} className="px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white">
            Seed 3-Agent Swarm
          </button>
          <button type="button" onClick={() => void loadTelemetry()} className="px-4 py-2 rounded-lg border border-white/15 text-xs font-mono text-slate-300 hover:text-white">
            Refresh ↻
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="rounded-xl border border-white/10 bg-[#0C0E14] p-5">
          <div className="text-[11px] text-slate-400">VAULT RESERVES</div>
          <div className="text-2xl font-bold text-white mt-1">${totalReserves.toFixed(4)}</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#0C0E14] p-5">
          <div className="text-[11px] text-slate-400">ACTIVE ESCROW</div>
          <div className="text-2xl font-bold text-cyan-300 mt-1">${totalLocked.toFixed(4)}</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#0C0E14] p-5">
          <div className="text-[11px] text-slate-400">REGISTERED AGENTS</div>
          <div className="text-2xl font-bold text-white mt-1">{agents.length}</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#0C0E14] p-5">
          <div className="text-[11px] text-slate-400">LEDGER ATTESTATION</div>
          <div className="text-sm font-bold text-emerald-400 mt-2">
            {audit ? `${audit.valid ? "VERIFIED" : "ALERT"} • ${audit.blocks} BLOCKS` : "CHECKING..."}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={lockEscrow} className="lg:col-span-5 rounded-xl border border-white/10 bg-[#0C0E14] p-6 space-y-4">
          <div className="text-xs font-mono uppercase tracking-wider text-violet-400">LOCK CONDITIONAL ESCROW</div>
          <div className="grid grid-cols-2 gap-3">
            <input value={buyerId} onChange={(e) => setBuyerId(e.target.value)} placeholder="Buyer Agent ID" className="rounded-lg border border-white/12 bg-[#050507] px-3 py-2 text-xs text-white" required />
            <input value={sellerId} onChange={(e) => setSellerId(e.target.value)} placeholder="Provider Agent ID" className="rounded-lg border border-white/12 bg-[#050507] px-3 py-2 text-xs text-white" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" step="0.0001" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount USD" className="rounded-lg border border-white/12 bg-[#050507] px-3 py-2 text-xs font-mono text-white" required />
            <input value={taskRef} onChange={(e) => setTaskRef(e.target.value)} placeholder="Task Reference" className="rounded-lg border border-white/12 bg-[#050507] px-3 py-2 text-xs text-white" required />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white">Lock Funds in Escrow</button>
        </form>

        <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#0C0E14] p-6 space-y-3">
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">LIVE SETTLEMENT LEDGER ({escrows.length})</div>
          {escrows.length === 0 ? (
            <p className="text-xs text-slate-400 py-6">No escrow contracts recorded yet. Lock a payment or seed the swarm to begin.</p>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {escrows.slice(0, 8).map((esc) => (
                <div key={esc.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-white">{esc.buyer_id} → <span className="text-cyan-300">{esc.seller_id}</span></div>
                    <div className="font-mono text-[11px] text-slate-500">{esc.task_ref} • ${esc.amount_usd.toFixed(4)}</div>
                  </div>
                  {esc.status === "LOCKED" ? (
                    <button type="button" onClick={() => void releaseEscrow(esc.id)} className="px-3 py-1.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 font-mono text-[11px]">Verify &amp; Release</button>
                  ) : (
                    <span className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 font-mono text-[11px]">SETTLED</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
