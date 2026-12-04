import { useCallback, useEffect, useState, type FormEvent } from "react";

const API_BASE = import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL) : "http://127.0.0.1:8000";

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
  const [statusMsg, setStatusMsg] = useState<string>("Connecting to Ghostwire...");
  const [scraping, setScraping] = useState<boolean>(false);

  const [agentId, setAgentId] = useState<string>("Buyer-Agent-01");
  const [agentRole, setAgentRole] = useState<string>("buyer");
  const [balanceUsd, setBalanceUsd] = useState<string>("25.00");
  const [capUsd, setCapUsd] = useState<string>("1.00");

  const [buyerId, setBuyerId] = useState<string>("Buyer-Agent-01");
  const [sellerId, setSellerId] = useState<string>("Data-Bot-01");
  const [escrowAmt, setEscrowAmt] = useState<string>("0.002");
  const [taskRef, setTaskRef] = useState<string>("arxiv-rag-query-01");

  const refreshAll = useCallback(async () => {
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
      setStatusMsg("Connected to Encrypted A2A Engine");
    } catch {
      setStatusMsg("Waiting for backend API at " + API_BASE);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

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
      setStatusMsg("Mandate encrypted & saved for " + agentId);
      await refreshAll();
    } else {
      const err = (await res.json()) as ApiError;
      setStatusMsg("Error: " + (err.detail ?? "Failed to save agent"));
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
      setStatusMsg("Locked $" + escrowAmt + " in AES-256-GCM escrow");
      await refreshAll();
    } else {
      const err = (await res.json()) as ApiError;
      setStatusMsg("Escrow rejected: " + (err.detail ?? "Unknown error"));
    }
  }

  async function handleReleaseEscrow(id: string) {
    const res = await fetch(API_BASE + "/escrow/" + id + "/release", { method: "POST" });
    if (res.ok) {
      setStatusMsg("Settled & signed escrow " + id);
      await refreshAll();
    }
  }

  async function handleScrape() {
    setScraping(true);
    setStatusMsg("Scraping latest arXiv cs.CR & cs.MA papers...");
    try {
      const res = await fetch(API_BASE + "/research/scrape", { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { fetched: number; papers: Paper[] };
        setPapers(data.papers);
        setStatusMsg("Ingested " + String(data.fetched) + " arXiv papers");
      }
    } finally {
      setScraping(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      <header className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-800 pb-5 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-emerald-400">
            GHOSTWIRE // ENCRYPTED A2A PAYMENT &amp; RESEARCH RAIL
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            AES-256-GCM + HMAC-SHA256 Hash-Chained Ledger • Two-Phase Agent Escrows • Autonomous arXiv Ingestion
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {audit && (
            <span
              className={
                audit.valid
                  ? "px-3 py-2 rounded-lg border bg-emerald-950/60 border-emerald-700 text-emerald-300"
                  : "px-3 py-2 rounded-lg border bg-rose-950/60 border-rose-700 text-rose-300"
              }
            >
              {audit.valid ? "CHAIN VERIFIED" : "TAMPER ALERT"} • {audit.blocks} blocks •{" "}
              {audit.head_hash.slice(0, 10)}…
            </span>
          )}
          <span className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg text-slate-300">
            {statusMsg}
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            1. Agent Spend Mandates
          </h2>
          <form onSubmit={handleCreateAgent} className="grid grid-cols-2 gap-2 text-xs">
            <input
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              placeholder="Agent ID"
              className="col-span-2 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5"
              required
            />
            <select
              value={agentRole}
              onChange={(e) => setAgentRole(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5"
            >
              <option value="buyer">Buyer Agent</option>
              <option value="provider">Provider Bot</option>
            </select>
            <input
              type="number"
              step="0.001"
              value={balanceUsd}
              onChange={(e) => setBalanceUsd(e.target.value)}
              placeholder="Balance ($)"
              className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5"
              required
            />
            <input
              type="number"
              step="0.001"
              value={capUsd}
              onChange={(e) => setCapUsd(e.target.value)}
              placeholder="Max Tx Cap ($)"
              className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5"
              required
            />
            <button
              type="submit"
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded px-3 py-1.5 transition"
            >
              Save Mandate
            </button>
          </form>

          <div className="space-y-2 overflow-y-auto max-h-80">
            {agents.map((a) => (
              <div
                key={a.id}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs flex justify-between items-center"
              >
                <div>
                  <div className="font-mono font-semibold text-slate-100">{a.id}</div>
                  <div className="text-slate-400">
                    {a.role} • cap {"$" + a.mandate_cap_usd.toFixed(3)}/tx
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-emerald-400 font-semibold">{"$" + a.balance_usd.toFixed(4)}</div>
                  <div className="text-amber-400 text-[11px]">locked {"$" + a.locked_usd.toFixed(4)}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            2. Live A2A Escrow Rail
          </h2>
          <form onSubmit={handleLockEscrow} className="grid grid-cols-2 gap-2 text-xs">
            <input
              value={buyerId}
              onChange={(e) => setBuyerId(e.target.value)}
              placeholder="Buyer ID"
              className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5"
              required
            />
            <input
              value={sellerId}
              onChange={(e) => setSellerId(e.target.value)}
              placeholder="Provider ID"
              className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5"
              required
            />
            <input
              type="number"
              step="0.0001"
              value={escrowAmt}
              onChange={(e) => setEscrowAmt(e.target.value)}
              placeholder="Amount ($)"
              className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5"
              required
            />
            <input
              value={taskRef}
              onChange={(e) => setTaskRef(e.target.value)}
              placeholder="Task Ref"
              className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5"
              required
            />
            <button
              type="submit"
              className="col-span-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded px-3 py-1.5 transition"
            >
              Lock Conditional Micropayment
            </button>
          </form>

          <div className="space-y-2 overflow-y-auto max-h-80">
            {escrows.map((esc) => (
              <div
                key={esc.id}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-mono text-slate-200">
                    {esc.buyer_id} → {esc.seller_id}
                  </div>
                  <div className="text-slate-400">
                    {"$" + esc.amount_usd.toFixed(4)} • {esc.task_ref}
                  </div>
                </div>
                {esc.status === "LOCKED" ? (
                  <button
                    type="button"
                    onClick={() => void handleReleaseEscrow(esc.id)}
                    className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold px-2.5 py-1 rounded text-[11px]"
                  >
                    Verify &amp; Release
                  </button>
                ) : (
                  <span className="text-emerald-400 font-mono font-semibold text-[11px]">
                    SETTLED
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              3. Protocol Research (cs.CR / cs.MA)
            </h2>
            <button
              type="button"
              disabled={scraping}
              onClick={() => void handleScrape()}
              className="bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white text-xs font-semibold px-3 py-1.5 rounded transition"
            >
              {scraping ? "Scraping..." : "Scrape arXiv"}
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-96">
            {papers.map((p) => (
              <article key={p.id} className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs">
                <div className="flex items-center justify-between text-[11px] text-indigo-400 font-mono mb-1">
                  <span>{p.category}</span>
                  <span>{p.published.slice(0, 10)}</span>
                </div>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-slate-100 hover:text-indigo-300 block mb-1"
                >
                  {p.title}
                </a>
                <p className="text-slate-400 line-clamp-3 leading-relaxed">{p.summary}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
