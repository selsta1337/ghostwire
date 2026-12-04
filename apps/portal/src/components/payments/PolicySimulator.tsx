"use client";

import { useState } from "react";

export function PolicySimulator() {
  const [maxTx, setMaxTx] = useState(5);
  const [dailyCap, setDailyCap] = useState(50);
  const [humanThreshold, setHumanThreshold] = useState(2);
  const [testAmount, setTestAmount] = useState(0.75);
  const [allowlisted, setAllowlisted] = useState(true);

  const exceedsMax = testAmount > maxTx;
  const exceedsDaily = testAmount > dailyCap;
  const needsHuman = testAmount > humanThreshold;

  const decision = !allowlisted
    ? "DENIED — Counterparty not in approved allowlist"
    : exceedsMax || exceedsDaily
      ? "DENIED — Exceeds deterministic spend ceiling"
      : needsHuman
        ? "ESCALATED — Requires human operator co-signature"
        : "AUTHORIZED — Autonomous execution permitted";

  return (
    <div className="rounded-2xl border border-white/12 bg-[#0C0E14] p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
        <span className="text-xs font-mono uppercase tracking-[0.18em] text-cyan-300">
          INTERACTIVE POLICY EVALUATOR
        </span>
        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-violet-500/20 text-violet-300">
          SIMULATION MODE
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <label className="space-y-1.5">
          <span className="text-slate-400">Max Transaction Amount (USD): ${maxTx.toFixed(2)}</span>
          <input type="range" min="0.1" max="25" step="0.1" value={maxTx} onChange={(e) => setMaxTx(Number(e.target.value))} className="w-full accent-[#7C3AED]" />
        </label>
        <label className="space-y-1.5">
          <span className="text-slate-400">Daily Velocity Limit (USD): ${dailyCap.toFixed(2)}</span>
          <input type="range" min="1" max="250" step="1" value={dailyCap} onChange={(e) => setDailyCap(Number(e.target.value))} className="w-full accent-[#7C3AED]" />
        </label>
        <label className="space-y-1.5">
          <span className="text-slate-400">Human Approval Threshold (USD): ${humanThreshold.toFixed(2)}</span>
          <input type="range" min="0.1" max="20" step="0.1" value={humanThreshold} onChange={(e) => setHumanThreshold(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
        </label>
        <label className="space-y-1.5">
          <span className="text-slate-400">Simulated Payment Request (USD): ${testAmount.toFixed(2)}</span>
          <input type="range" min="0.01" max="30" step="0.01" value={testAmount} onChange={(e) => setTestAmount(Number(e.target.value))} className="w-full accent-[#22D3EE]" />
        </label>
      </div>

      <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
        <input type="checkbox" checked={allowlisted} onChange={(e) => setAllowlisted(e.target.checked)} className="accent-[#7C3AED]" />
        <span>Counterparty is present in approved provider registry (GW-USD / Primary Rail)</span>
      </label>

      <div className="rounded-xl border border-white/10 bg-[#050507] p-4 font-mono text-xs text-cyan-300">
        {decision}
      </div>
    </div>
  );
}
