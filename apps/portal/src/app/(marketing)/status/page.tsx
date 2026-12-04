"use client";

import { useEffect, useState } from "react";
import { COMPANY_CONFIG } from "@/config/company";

export default function StatusPage() {
  const [healthy, setHealthy] = useState<boolean | null>(null);
  const [blocks, setBlocks] = useState<number>(0);

  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const res = await fetch(`${COMPANY_CONFIG.apiBaseUrl}/ledger/verify`);
        if (!active) return;
        if (res.ok) {
          const data = (await res.json()) as { valid: boolean; blocks: number };
          setHealthy(Boolean(data.valid));
          setBlocks(Number(data.blocks || 0));
        } else {
          setHealthy(false);
        }
      } catch {
        if (active) setHealthy(false);
      }
    }
    void check();
    return () => { active = false; };
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-6 py-16 space-y-8">
      <div className="space-y-2">
        <div className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-300">INFRASTRUCTURE TELEMETRY</div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white">Clearinghouse &amp; Node Status</h1>
      </div>
      <div className="rounded-2xl border border-white/12 bg-[#0C0E14] p-6 flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-white">Primary Settlement Endpoint</div>
          <div className="text-xs font-mono text-slate-400 mt-1">{COMPANY_CONFIG.apiBaseUrl}</div>
        </div>
        <div className="text-right font-mono text-xs">
          <div className={healthy ? "text-cyan-300" : "text-amber-300"}>
            {healthy === null ? "PROBING..." : healthy ? "OPERATIONAL • CHAIN VERIFIED" : "DEGRADED / WAKING"}
          </div>
          <div className="text-slate-500 mt-1">{blocks} signed blocks</div>
        </div>
      </div>
    </div>
  );
}
