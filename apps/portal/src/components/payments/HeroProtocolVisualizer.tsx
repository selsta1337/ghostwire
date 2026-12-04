"use client";

import { useEffect, useState } from "react";

interface ProtocolStep {
  id: string;
  actor: string;
  title: string;
  protocolLine: string;
  detail: string;
}

const STEPS: ProtocolStep[] = [
  {
    id: "01",
    actor: "AGENT A (BUYER)",
    title: "Service Request Initiated",
    protocolLine: "GET /v1/intelligence/synthesis HTTP/1.1",
    detail: "Autonomous orchestrator requests cryptographic risk synthesis from a provider agent.",
  },
  {
    id: "02",
    actor: "PROVIDER GATEWAY",
    title: "HTTP 402 Payment Required",
    protocolLine: "HTTP/1.1 402 Payment Required | X-Payment-Required: 0.0020 GW-USD",
    detail: "Server returns deterministic price quote, receiver identity, and nonce challenge.",
  },
  {
    id: "03",
    actor: "MANDATE POLICY ENGINE",
    title: "Payment Authorization",
    protocolLine: "HMAC-SHA256 Mandate Check: amount <= $5.00 cap [PASS]",
    detail: "Buyer policy engine validates per-transaction cap, counterparty allowlist, and treasury balance.",
  },
  {
    id: "04",
    actor: "GHOSTWIRE PAYMENT ENGINE",
    title: "Encrypted Escrow Lock",
    protocolLine: "POST /escrow/lock -> AES-256-GCM Vault Segregated",
    detail: "Funds are atomically reserved in 1:1 segregated escrow pending deliverable proof.",
  },
  {
    id: "05",
    actor: "VERIFICATION LAYER",
    title: "Cryptographic Verification",
    protocolLine: "Attestation Hash Verified | SHA-256 Chain Block Appended",
    detail: "Payload signature and response digest are verified against the contracted task reference.",
  },
  {
    id: "06",
    actor: "SETTLEMENT RAIL",
    title: "Deterministic Settlement",
    protocolLine: "POST /escrow/{id}/release -> Finality Confirmed",
    detail: "Escrow transitions to SETTLED and appends a tamper-evident audit block.",
  },
  {
    id: "07",
    actor: "AGENT B (PROVIDER)",
    title: "Agent B Receives Payment",
    protocolLine: "HTTP/1.1 200 OK | X-Payment-Receipt: settled",
    detail: "Provider treasury credits 0.0020 GW-USD and delivers verified output to Agent A.",
  },
];

export function HeroProtocolVisualizer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STEPS.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [playing]);

  const current = STEPS[activeIndex];

  return (
    <div className="rounded-2xl border border-white/12 bg-[#0C0E14]/95 p-5 sm:p-6 shadow-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          <span className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-300">
            CONCEPTUAL PROTOCOL FLOW • x402 LIFECYCLE
          </span>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="px-3 py-1 rounded border border-white/12 bg-white/[0.03] hover:border-cyan-400/40 text-[11px] font-mono text-slate-300 hover:text-white transition"
        >
          {playing ? "PAUSE SIGNAL" : "RESUME SIGNAL"}
        </button>
      </div>

      <div className="space-y-1.5">
        {STEPS.map((step, idx) => {
          const isActive = idx === activeIndex;
          const isCompleted = idx < activeIndex;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                setPlaying(false);
                setActiveIndex(idx);
              }}
              className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition flex items-center justify-between gap-3 ${
                isActive
                  ? "border-[#7C3AED] bg-[#7C3AED]/15 text-white"
                  : isCompleted
                    ? "border-cyan-500/25 bg-cyan-500/[0.04] text-slate-200"
                    : "border-white/[0.06] bg-[#141821]/60 text-slate-400 hover:border-white/15"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[11px] font-mono text-cyan-300 shrink-0">{step.id}</span>
                <span className="text-xs font-semibold truncate">{step.title}</span>
              </div>
              <span className="text-[10px] font-mono uppercase text-slate-400 shrink-0">
                {step.actor}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-white/10 bg-[#050507] p-4 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>ACTIVE FRAME {current.id} / 07</span>
          <span className="text-violet-300">CONCEPTUAL SIMULATION</span>
        </div>
        <div className="font-mono text-xs text-cyan-300 break-all">{current.protocolLine}</div>
        <p className="text-xs text-slate-400 leading-relaxed">{current.detail}</p>
      </div>
    </div>
  );
}
