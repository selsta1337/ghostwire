import { useCallback, useEffect, useState, type FormEvent } from "react";

const API_BASE = import.meta.env.VITE_API_URL
  ? String(import.meta.env.VITE_API_URL)
  : "https://ghostwire1.onrender.com";

const USD = String.fromCharCode(36);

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

interface Paper {
  id: string;
  title: string;
  summary: string;
  category: string;
  published: string;
  url: string;
}

interface ChainAudit {
  valid: boolean;
  blocks: number;
  head_hash: string;
  cipher: string;
}

interface ApiError {
  detail?: string;
}

export function App() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [escrows, setEscrows] = useState<Escrow[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [audit, setAudit] = useState<ChainAudit>();
  const [connected, setConnected] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>("Syncing clearinghouse telemetry...");
  const [copiedHash, setCopiedHash] = useState<boolean>(false);
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);

  const [scraping, setScraping] = useState<boolean>(false);
  const [seeding, setSeeding] = useState<boolean>(false);
  const [releasingId, setReleasingId] = useState<string>("");
  const [escrowFilter, setEscrowFilter] = useState<string>("ALL");
  const [paperQuery, setPaperQuery] = useState<string>("");

  const [agentId, setAgentId] = useState<string>("Orchestrator-Buyer-01");
  const [agentRole, setAgentRole] = useState<string>("buyer");
  const [balanceUsd, setBalanceUsd] = useState<string>("50.00");
  const [capUsd, setCapUsd] = useState<string>("5.00");

  const [buyerId, setBuyerId] = useState<string>("Orchestrator-Buyer-01");
  const [sellerId, setSellerId] = useState<string>("ArXiv-Scraper-Bot");
  const [escrowAmt, setEscrowAmt] = useState<string>("0.002");
  const [taskRef, setTaskRef] = useState<string>("arxiv-cs-cr-synthesis-01");

  const syncAll = useCallback(async () => {
    try {
      const [aRes, eRes, pRes, vRes] = await Promise.all([
        fetch(API_BASE + "/agents"),
        fetch(API_BASE + "/escrows"),
        fetch(API_BASE + "/research"),
        fetch(API_BASE + "/ledger/verify"),
      ]);
      if (aRes.ok) setAgents((await aRes.json()) as Agent[]);
      if (eRes.ok) setEscrows((await eRes.json()) as Escrow[]);
      if (pRes.ok) setPapers((await pRes.json()) as Paper[]);
      if (vRes.ok) setAudit((await vRes.json()) as ChainAudit);
      setConnected(true);
      setStatusMsg("Clearinghouse Online");
    } catch {
      setConnected(false);
      setStatusMsg("Waking Render Engine (" + API_BASE + ")");
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initialLoad() {
      try {
        const [aRes, eRes, pRes, vRes] = await Promise.all([
          fetch(API_BASE + "/agents"),
          fetch(API_BASE + "/escrows"),
          fetch(API_BASE + "/research"),
          fetch(API_BASE + "/ledger/verify"),
        ]);
        if (!active) return;
        if (aRes.ok) setAgents((await aRes.json()) as Agent[]);
        if (eRes.ok) setEscrows((await eRes.json()) as Escrow[]);
        if (pRes.ok) setPapers((await pRes.json()) as Paper[]);
        if (vRes.ok) setAudit((await vRes.json()) as ChainAudit);
        setConnected(true);
        setStatusMsg("Clearinghouse Online");
      } catch {
        if (!active) return;
        setConnected(false);
        setStatusMsg("Waking Render Engine (" + API_BASE + ")");
      }
    }
    void initialLoad();
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateAgent(e: FormEvent) {
    e.preventDefault();
    const res = await fetch(API_BASE + "/agents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: agentId.trim(),
        role: agentRole,
        balance_usd: Number(balanceUsd),
        mandate_cap_usd: Number(capUsd),
      }),
    });
    if (res.ok) {
      setStatusMsg("Mandate encrypted & committed for " + agentId.trim());
      await syncAll();
    } else {
      const err = (await res.json()) as ApiError;
      setStatusMsg("Mandate rejected: " + (err.detail ?? "Request failed"));
    }
  }

  async function handleSeedSwarm() {
    setSeeding(true);
    setStatusMsg("Provisioning 3-agent swarm mandates...");
    try {
      const presets = [
        { id: "Orchestrator-Buyer-01", role: "buyer", balance_usd: 50.0, mandate_cap_usd: 5.0 },
        { id: "ArXiv-Scraper-Bot", role: "provider", balance_usd: 0.0, mandate_cap_usd: 5.0 },
        { id: "Security-Auditor-Bot", role: "provider", balance_usd: 0.0, mandate_cap_usd: 5.0 },
      ];
      for (const preset of presets) {
        await fetch(API_BASE + "/agents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(preset),
        });
      }
      setStatusMsg("Provisioned 3 swarm agents");
      await syncAll();
    } finally {
      setSeeding(false);
    }
  }

  async function handleLockEscrow(e: FormEvent) {
    e.preventDefault();
    const res = await fetch(API_BASE + "/escrow/lock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        buyer_id: buyerId.trim(),
        seller_id: sellerId.trim(),
        amount_usd: Number(escrowAmt),
        task_ref: taskRef.trim(),
      }),
    });
    if (res.ok) {
      setStatusMsg("Locked " + USD + escrowAmt + " in AES-256-GCM escrow");
      await syncAll();
    } else {
      const err = (await res.json()) as ApiError;
      setStatusMsg("Escrow blocked: " + (err.detail ?? "Policy check failed"));
    }
  }

  async function handleReleaseEscrow(id: string) {
    setReleasingId(id);
    try {
      const res = await fetch(API_BASE + "/escrow/" + id + "/release", { method: "POST" });
      if (res.ok) {
        setStatusMsg("Verified & settled escrow " + id.slice(0, 8));
        await syncAll();
      }
    } finally {
      setReleasingId("");
    }
  }

  async function handleScrape() {
    setScraping(true);
    setStatusMsg("Ingesting latest arXiv cs.CR & cs.MA abstracts...");
    try {
      const res = await fetch(API_BASE + "/research/scrape", { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { fetched: number; papers: Paper[] };
        setPapers(data.papers);
        setStatusMsg("Indexed " + String(data.fetched) + " research papers");
        await syncAll();
      }
    } finally {
      setScraping(false);
    }
  }

  function handleCopyHash() {
    if (!audit) return;
    void navigator.clipboard.writeText(audit.head_hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 1800);
  }

  const curlSnippet = [
    "curl -X POST",
    API_BASE + "/escrow/lock",
    '-H "Content-Type: application/json"',
    "-d '" + JSON.stringify({ buyer_id: "Orchestrator-Buyer-01", seller_id: "ArXiv-Scraper-Bot", amount_usd: 0.002, task_ref: "rag-query-01" }) + "'",
  ].join(" ");

  function handleCopyCurl() {
    void navigator.clipboard.writeText(curlSnippet);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 1800);
  }

  const totalLiquidity = agents.reduce((acc, a) => acc + a.balance_usd, 0);
  const totalLocked = agents.reduce((acc, a) => acc + a.locked_usd, 0);
  const lockedCount = escrows.filter((e) => e.status === "LOCKED").length;

  const filteredEscrows = escrows.filter((e) =>
    escrowFilter === "ALL" ? true : e.status === escrowFilter,
  );

  const filteredPapers = papers.filter((p) => {
    const q = paperQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q)
        ? true
        : p.summary.toLowerCase().includes(q)
          ? true
          : p.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_40%_at_50%_-10%,rgba(16,185,129,0.12),transparent)]" />

      <header className="sticky top-0 z-30 border-b border-white/10 bg-zinc-950/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.18)]">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-emerald-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
                <path d="M12 22V12" />
                <path d="M21 7l-9 5-9-5" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold tracking-tight text-white text-base">GHOSTWIRE</span>
                <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400">
                  A2A Rail v1.0
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 hidden sm:block">
                Cryptographic Agent Clearinghouse
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-mono">
            {audit && (
              <button
                type="button"
                onClick={handleCopyHash}
                title="Click to copy full HMAC-SHA256 head hash"
                className={
                  audit.valid
                    ? "flex items-center gap-2 px-3 py-1.5 rounded-full border bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15 transition tabular-nums"
                    : "flex items-center gap-2 px-3 py-1.5 rounded-full border bg-rose-500/10 border-rose-500/30 text-rose-300 transition tabular-nums"
                }
              >
                <span
                  className={
                    audit.valid
                      ? "h-2 w-2 rounded-full bg-emerald-400 animate-pulse"
                      : "h-2 w-2 rounded-full bg-rose-400"
                  }
                />
                <span>{audit.valid ? "CHAIN VERIFIED" : "TAMPER ALERT"}</span>
                <span className="text-zinc-500">•</span>
                <span>{audit.blocks} blk</span>
                <span className="hidden md:inline text-zinc-400">
                  {copiedHash ? "Copied!" : audit.head_hash.slice(0, 10) + "…"}
                </span>
              </button>
            )}

            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-white/10 text-zinc-300">
              <span
                className={
                  connected ? "h-1.5 w-1.5 rounded-full bg-emerald-400" : "h-1.5 w-1.5 rounded-full bg-amber-400"
                }
              />
              <span className="truncate max-w-52">{statusMsg}</span>
            </div>

            <button
              type="button"
              onClick={() => void syncAll()}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 transition"
            >
              Sync
            </button>

            <a
              href={API_BASE + "/docs"}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-white text-zinc-950 font-semibold hover:bg-zinc-200 transition"
            >
              API Docs
            </a>
          </div>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-6 py-8 space-y-8">
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400 mb-2">
              <span>AES-256-GCM STATE ENCRYPTION</span>
              <span className="text-zinc-600">/</span>
              <span>HMAC-SHA256 AUDIT LOG</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Autonomous Agent Clearinghouse &amp; Conditional Escrow Rail
            </h1>
            <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
              Enforce deterministic spend caps, lock sub-cent conditional micropayments across multi-agent swarms,
              and verify every settlement block in real time.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-zinc-900/70 border border-white/10 p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Total Vault Liquidity
            </div>
            <div className="text-2xl font-semibold font-mono text-white mt-1.5 tabular-nums">
              {USD + totalLiquidity.toFixed(4)}
            </div>
            <div className="text-xs text-zinc-500 mt-1">
              Across {agents.length} registered agent mandates
            </div>
          </div>

          <div className="rounded-xl bg-zinc-900/70 border border-white/10 p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Active Escrow Locked
            </div>
            <div className="text-2xl font-semibold font-mono text-amber-400 mt-1.5 tabular-nums">
              {USD + totalLocked.toFixed(4)}
            </div>
            <div className="text-xs text-zinc-500 mt-1">
              {lockedCount} pending conditional settlements
            </div>
          </div>

          <div className="rounded-xl bg-zinc-900/70 border border-white/10 p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Cryptographic Cipher
            </div>
            <div className="text-xl font-semibold font-mono text-emerald-400 mt-1.5">
              AES-256-GCM
            </div>
            <div className="text-xs text-zinc-500 mt-1 font-mono tabular-nums">
              {audit ? String(audit.blocks) + " signed ledger blocks" : "Awaiting chain audit"}
            </div>
          </div>

          <div className="rounded-xl bg-zinc-900/70 border border-white/10 p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Protocol Intelligence
            </div>
            <div className="text-2xl font-semibold font-mono text-cyan-400 mt-1.5 tabular-nums">
              {papers.length}
            </div>
            <div className="text-xs text-zinc-500 mt-1">
              Indexed arXiv cs.CR &amp; cs.MA abstracts
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-zinc-900/60 border border-white/10 p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white tracking-tight">
                  1. Agent Spend Mandates
                </h2>
                <p className="text-xs text-zinc-500">Policy caps &amp; encrypted vault balances</p>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleSeedSwarm()}
                className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 transition disabled:opacity-50"
              >
                {seeding ? "Seeding..." : "+ Seed Swarm"}
              </button>
            </div>

            <form onSubmit={handleCreateAgent} className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="col-span-2">
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">Agent Identifier</label>
                <input
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                  placeholder="Orchestrator-Buyer-01"
                  className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-400/60 focus:outline-none rounded-lg px-3 py-2 font-mono text-zinc-100"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">Role</label>
                <select
                  value={agentRole}
                  onChange={(e) => setAgentRole(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-400/60 focus:outline-none rounded-lg px-3 py-2 text-zinc-100"
                >
                  <option value="buyer">Buyer Agent</option>
                  <option value="provider">Provider Bot</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                  Vault Deposit ({USD})
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={balanceUsd}
                  onChange={(e) => setBalanceUsd(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-400/60 focus:outline-none rounded-lg px-3 py-2 font-mono tabular-nums text-zinc-100"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                  Max Tx Cap ({USD})
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={capUsd}
                  onChange={(e) => setCapUsd(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-emerald-400/60 focus:outline-none rounded-lg px-3 py-2 font-mono tabular-nums text-zinc-100"
                  required
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-lg px-3 py-2 transition"
                >
                  Commit Mandate
                </button>
              </div>
            </form>

            <div className="space-y-2.5 overflow-y-auto max-h-96 pr-1">
              {agents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-zinc-500">
                  No agents registered yet. Click <span className="text-zinc-300">+ Seed Swarm</span> or commit a mandate above.
                </div>
              ) : (
                agents.map((a) => {
                  const total = a.balance_usd + a.locked_usd;
                  const lockedPct = total > 0 ? Math.min(100, Math.round((a.locked_usd / total) * 100)) : 0;
                  return (
                    <div
                      key={a.id}
                      className="rounded-xl bg-zinc-950/90 border border-white/10 p-3.5 text-xs space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono font-semibold text-zinc-100">{a.id}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className={
                                a.role === "buyer"
                                  ? "text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                                  : "text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                              }
                            >
                              {a.role}
                            </span>
                            <span className="text-zinc-500 font-mono tabular-nums">
                              cap {USD + a.mandate_cap_usd.toFixed(3)}/tx
                            </span>
                          </div>
                        </div>
                        <div className="text-right font-mono tabular-nums">
                          <div className="text-emerald-400 font-semibold">
                            {USD + a.balance_usd.toFixed(4)}
                          </div>
                          <div className="text-amber-400/90 text-[11px]">
                            locked {USD + a.locked_usd.toFixed(4)}
                          </div>
                        </div>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
                        <div
                          className="h-full bg-amber-400 transition-all"
                          style={{ width: String(lockedPct) + "%" }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-zinc-900/60 border border-white/10 p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-white tracking-tight">
                  2. Two-Phase Escrow Rail
                </h2>
                <p className="text-xs text-zinc-500">Conditional micropayment lock &amp; release</p>
              </div>
              <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-white/10 text-[10px] font-mono">
                {["ALL", "LOCKED", "SETTLED"].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setEscrowFilter(tab)}
                    className={
                      escrowFilter === tab
                        ? "px-2 py-1 rounded bg-white/10 text-white"
                        : "px-2 py-1 rounded text-zinc-500 hover:text-zinc-300"
                    }
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleLockEscrow} className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">Buyer ID</label>
                <input
                  value={buyerId}
                  onChange={(e) => setBuyerId(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-cyan-400/60 focus:outline-none rounded-lg px-3 py-2 font-mono text-zinc-100"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">Provider ID</label>
                <input
                  value={sellerId}
                  onChange={(e) => setSellerId(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-cyan-400/60 focus:outline-none rounded-lg px-3 py-2 font-mono text-zinc-100"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                  Amount ({USD})
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={escrowAmt}
                  onChange={(e) => setEscrowAmt(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-cyan-400/60 focus:outline-none rounded-lg px-3 py-2 font-mono tabular-nums text-zinc-100"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">Task Reference</label>
                <input
                  value={taskRef}
                  onChange={(e) => setTaskRef(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-cyan-400/60 focus:outline-none rounded-lg px-3 py-2 font-mono text-zinc-100"
                  required
                />
              </div>

              <button
                type="submit"
                className="col-span-2 bg-cyan-400 hover:bg-cyan-300 text-zinc-950 font-semibold rounded-lg px-3 py-2 transition"
              >
                Lock Conditional Micropayment
              </button>
            </form>

            <div className="space-y-2.5 overflow-y-auto max-h-96 pr-1">
              {filteredEscrows.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-zinc-500">
                  No escrows in {escrowFilter} state. Lock a conditional payment above to append a block.
                </div>
              ) : (
                filteredEscrows.map((esc) => (
                  <div
                    key={esc.id}
                    className="rounded-xl bg-zinc-950/90 border border-white/10 p-3.5 text-xs flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-zinc-100 truncate">
                        {esc.buyer_id} <span className="text-zinc-500">→</span> {esc.seller_id}
                      </div>
                      <div className="text-zinc-400 font-mono tabular-nums mt-1 truncate">
                        <span className="text-cyan-300 font-semibold">
                          {USD + esc.amount_usd.toFixed(4)}
                        </span>{" "}
                        • {esc.task_ref}
                      </div>
                    </div>

                    {esc.status === "LOCKED" ? (
                      <button
                        type="button"
                        disabled={releasingId === esc.id}
                        onClick={() => void handleReleaseEscrow(esc.id)}
                        className="shrink-0 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-zinc-950 font-semibold px-3 py-1.5 rounded-lg text-[11px] transition"
                      >
                        {releasingId === esc.id ? "Settling..." : "Verify & Release"}
                      </button>
                    ) : (
                      <span className="shrink-0 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-mono font-semibold text-[10px]">
                        SETTLED
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-zinc-900/60 border border-white/10 p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-white tracking-tight">
                  3. Protocol Research Feed
                </h2>
                <p className="text-xs text-zinc-500">Autonomous arXiv cs.CR &amp; cs.MA ingestion</p>
              </div>
              <button
                type="button"
                disabled={scraping}
                onClick={() => void handleScrape()}
                className="bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
              >
                {scraping ? "Ingesting..." : "Scrape arXiv"}
              </button>
            </div>

            <input
              value={paperQuery}
              onChange={(e) => setPaperQuery(e.target.value)}
              placeholder="Filter papers by keyword or category..."
              className="w-full bg-zinc-950 border border-white/10 focus:border-indigo-400/60 focus:outline-none rounded-lg px-3 py-2 text-xs text-zinc-100"
            />

            <div className="space-y-3 overflow-y-auto max-h-96 pr-1">
              {filteredPapers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-zinc-500">
                  No papers indexed yet. Click <span className="text-zinc-300">Scrape arXiv</span> to fetch live research.
                </div>
              ) : (
                filteredPapers.map((p) => (
                  <article
                    key={p.id}
                    className="rounded-xl bg-zinc-950/90 border border-white/10 hover:border-indigo-500/30 p-3.5 text-xs transition"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                      <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                        {p.category}
                      </span>
                      <span className="text-zinc-500 tabular-nums">{p.published.slice(0, 10)}</span>
                    </div>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-zinc-100 hover:text-indigo-300 block mb-1.5 leading-snug"
                    >
                      {p.title}
                    </a>
                    <p className="text-zinc-400 line-clamp-3 leading-relaxed">{p.summary}</p>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-zinc-900/50 border border-white/10 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              Swarm Developer Onboarding
            </div>
            <p className="text-xs text-zinc-400">
              Any external OpenClaw, LangGraph, CrewAI, or Python worker joins the clearinghouse via standard HTTP/JSON:
            </p>
          </div>

          <div className="flex items-center gap-2 bg-zinc-950 border border-white/10 rounded-xl px-3.5 py-2.5 max-w-full overflow-x-auto">
            <code className="text-[11px] font-mono text-zinc-300 whitespace-nowrap">
              {curlSnippet}
            </code>
            <button
              type="button"
              onClick={handleCopyCurl}
              className="shrink-0 px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-[11px] font-mono text-white transition"
            >
              {copiedCurl ? "Copied" : "Copy"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
