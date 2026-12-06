import { useCallback, useEffect, useState, type FormEvent } from "react";

const API_BASE = import.meta.env.VITE_API_URL
  ? String(import.meta.env.VITE_API_URL)
  : "https://ghostwire1.onrender.com";

const USD = String.fromCharCode(36);

type HapticStyle = "light" | "medium" | "success" | "error";

function triggerHaptic(style: HapticStyle) {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return;
  }
  if (style === "light") {
    navigator.vibrate(8);
  } else if (style === "medium") {
    navigator.vibrate(18);
  } else if (style === "success") {
    navigator.vibrate([12, 35, 22]);
  } else {
    navigator.vibrate([35, 30, 35]);
  }
}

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
  const [statusMsg, setStatusMsg] = useState<string>("Connecting to settlement network...");
  const [copiedHash, setCopiedHash] = useState<boolean>(false);
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<"settlements" | "agents" | "research">("settlements");
  const [showAgentModal, setShowAgentModal] = useState<boolean>(false);

  const [scraping, setScraping] = useState<boolean>(false);
  const [seeding, setSeeding] = useState<boolean>(false);
  const [locking, setLocking] = useState<boolean>(false);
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
      setStatusMsg("All systems operational");
    } catch {
      setConnected(false);
      setStatusMsg("Waking settlement node (" + API_BASE + ")");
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
        setStatusMsg("All systems operational");
      } catch {
        if (!active) return;
        setConnected(false);
        setStatusMsg("Waking settlement node (" + API_BASE + ")");
      }
    }
    void initialLoad();
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateAgent(e: FormEvent) {
    e.preventDefault();
    triggerHaptic("medium");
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
      triggerHaptic("success");
      setStatusMsg("Vault mandate provisioned for " + agentId.trim());
      setShowAgentModal(false);
      setActiveTab("agents");
      await syncAll();
    } else {
      triggerHaptic("error");
      const err = (await res.json()) as ApiError;
      setStatusMsg("Mandate rejected: " + (err.detail ?? "Request failed"));
    }
  }

  async function handleSeedSwarm() {
    triggerHaptic("medium");
    setSeeding(true);
    setStatusMsg("Provisioning 3-agent swarm vaults...");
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
      triggerHaptic("success");
      setStatusMsg("3 swarm agents provisioned and funded");
      await syncAll();
    } finally {
      setSeeding(false);
    }
  }

  async function handleLockEscrow(e: FormEvent) {
    e.preventDefault();
    triggerHaptic("medium");
    setLocking(true);
    try {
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
        triggerHaptic("success");
        setStatusMsg("Locked " + USD + escrowAmt + " in 1:1 encrypted escrow");
        setActiveTab("settlements");
        await syncAll();
      } else {
        triggerHaptic("error");
        const err = (await res.json()) as ApiError;
        setStatusMsg("Escrow blocked: " + (err.detail ?? "Policy check failed"));
      }
    } finally {
      setLocking(false);
    }
  }

  async function handleReleaseEscrow(id: string) {
    triggerHaptic("medium");
    setReleasingId(id);
    try {
      const res = await fetch(API_BASE + "/escrow/" + id + "/release", { method: "POST" });
      if (res.ok) {
        triggerHaptic("success");
        setStatusMsg("Verified & settled escrow " + id.slice(0, 8));
        await syncAll();
      } else {
        triggerHaptic("error");
      }
    } finally {
      setReleasingId("");
    }
  }

  async function handleScrape() {
    triggerHaptic("medium");
    setScraping(true);
    setStatusMsg("Syncing latest arXiv cs.CR & cs.MA papers...");
    try {
      const res = await fetch(API_BASE + "/research/scrape", { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { fetched: number; papers: Paper[] };
        setPapers(data.papers);
        triggerHaptic("success");
        setStatusMsg("Indexed " + String(data.fetched) + " research papers");
        setActiveTab("research");
        await syncAll();
      } else {
        triggerHaptic("error");
      }
    } finally {
      setScraping(false);
    }
  }

  function handleCopyHash() {
    if (!audit) return;
    triggerHaptic("light");
    void navigator.clipboard.writeText(audit.head_hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 1800);
  }

  const curlSnippet = [
    "curl -X POST",
    API_BASE + "/escrow/lock",
    '-H "Content-Type: application/json"',
    "-d '" +
      JSON.stringify({
        buyer_id: "Orchestrator-Buyer-01",
        seller_id: "ArXiv-Scraper-Bot",
        amount_usd: 0.002,
        task_ref: "rag-query-01",
      }) +
      "'",
  ].join(" ");

  function handleCopyCurl() {
    triggerHaptic("light");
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
    return p.title.toLowerCase().includes(q)
      ? true
      : p.summary.toLowerCase().includes(q)
        ? true
        : p.category.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans overflow-x-clip">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <a
              href="#top"
              onClick={() => triggerHaptic("light")}
              className="group flex items-center gap-3"
            >
              <div className="h-9 w-9 rounded-full bg-[#2775CA] flex items-center justify-center shadow-sm shadow-[#2775CA]/25 group-hover:scale-105 group-hover:shadow-md group-hover:shadow-[#2775CA]/35 transition-all duration-200">
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M7 5.5a8.5 8.5 0 0 0 0 13" strokeLinecap="round" />
                  <path d="M17 5.5a8.5 8.5 0 0 1 0 13" strokeLinecap="round" />
                  <path d="M12 6.5v11" strokeLinecap="round" />
                  <path d="M14.5 9.2c0-1.2-1.1-2-2.5-2s-2.5.8-2.5 2 1.1 1.8 2.5 2.1 2.5.9 2.5 2.2-1.1 2-2.5 2-2.5-.8-2.5-2" strokeLinecap="round" />
                </svg>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-slate-950 text-lg group-hover:text-[#2775CA] transition-colors">
                  Ghostwire
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-[#2775CA] border border-sky-200/80">
                  USD Clearing
                </span>
              </div>
            </a>

            <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-slate-600">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setActiveTab("settlements");
                }}
                className={
                  activeTab === "settlements"
                    ? "gw-tactile px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-950 font-semibold"
                    : "gw-tactile px-3.5 py-1.5 rounded-full hover:bg-slate-100/70 hover:text-slate-950"
                }
              >
                Settlements
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setActiveTab("agents");
                }}
                className={
                  activeTab === "agents"
                    ? "gw-tactile px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-950 font-semibold"
                    : "gw-tactile px-3.5 py-1.5 rounded-full hover:bg-slate-100/70 hover:text-slate-950"
                }
              >
                Agent Network ({agents.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setActiveTab("research");
                }}
                className={
                  activeTab === "research"
                    ? "gw-tactile px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-950 font-semibold"
                    : "gw-tactile px-3.5 py-1.5 rounded-full hover:bg-slate-100/70 hover:text-slate-950"
                }
              >
                Intelligence ({papers.length})
              </button>
              <a
                href="#transparency"
                onClick={() => triggerHaptic("light")}
                className="gw-tactile px-3.5 py-1.5 rounded-full hover:bg-slate-100/70 hover:text-slate-950"
              >
                Transparency
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {audit && (
              <button
                type="button"
                onClick={handleCopyHash}
                title="Click to copy HMAC-SHA256 ledger proof"
                className={
                  audit.valid
                    ? "gw-tactile hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium hover:bg-emerald-100/80 hover:border-emerald-300"
                    : "gw-tactile hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium"
                }
              >
                <span
                  className={
                    audit.valid
                      ? "h-2 w-2 rounded-full bg-emerald-500 animate-pulse"
                      : "h-2 w-2 rounded-full bg-rose-500"
                  }
                />
                <span>{audit.valid ? "1:1 Reserve Verified" : "Audit Alert"}</span>
                <span className="text-emerald-600/60">•</span>
                <span className="font-mono tabular-nums">{audit.blocks} blocks</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setShowAgentModal(true);
              }}
              className="gw-tactile gw-shimmer-btn px-4 py-2 rounded-full bg-[#2775CA] hover:bg-[#1E60A8] text-white text-sm font-semibold shadow-sm shadow-[#2775CA]/25 hover:shadow-md hover:shadow-[#2775CA]/30"
            >
              + New Agent
            </button>
          </div>
        </div>
      </header>

      <section id="top" className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-sky-50/90 via-blue-50/40 to-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="gw-blob-1 absolute -top-28 -left-24 h-[440px] w-[440px] bg-[#2775CA]/18 blur-3xl" />
          <div className="gw-blob-2 absolute top-12 right-[18%] h-[420px] w-[420px] bg-sky-400/18 blur-3xl" />
          <div className="gw-blob-3 absolute -bottom-28 left-[32%] h-[360px] w-[360px] bg-indigo-400/14 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-xs border border-sky-200/90 shadow-xs text-xs font-semibold text-[#2775CA]">
              <span
                className={
                  connected ? "h-2 w-2 rounded-full bg-emerald-500 animate-pulse" : "h-2 w-2 rounded-full bg-amber-400"
                }
              />
              <span>{statusMsg}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-slate-950 leading-[1.08]">
              Digital dollars built for{" "}
              <span className="font-serif italic font-normal text-[#2775CA]">
                autonomous agents.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Ghostwire gives AI swarms a programmable clearinghouse to hold, escrow, and settle
              sub-cent dollar payments in milliseconds—backed 1:1 in AES-256-GCM encrypted vaults
              with deterministic spend mandates.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleSeedSwarm()}
                className="gw-tactile gw-shimmer-btn group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-white text-sm font-semibold shadow-sm hover:shadow-lg hover:shadow-slate-950/20"
              >
                <span>{seeding ? "Provisioning Swarm..." : "Seed 3-Agent Swarm"}</span>
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </button>

              <a
                href={API_BASE + "/docs"}
                target="_blank"
                rel="noreferrer"
                onClick={() => triggerHaptic("light")}
                className="gw-tactile px-6 py-3 rounded-full bg-white/90 hover:bg-white border border-slate-300 hover:border-[#2775CA]/50 text-slate-800 hover:text-[#2775CA] text-sm font-semibold shadow-2xs hover:shadow-md"
              >
                Explore API Reference
              </a>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  void syncAll();
                }}
                className="gw-tactile group inline-flex items-center gap-1.5 px-4 py-3 rounded-full text-sm font-medium text-slate-600 hover:text-[#2775CA]"
              >
                <span>Refresh Telemetry</span>
                <span className="inline-block transition-transform duration-300 group-hover:rotate-180">
                  ↻
                </span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div aria-hidden="true" className="gw-blob-2 pointer-events-none absolute -inset-4 rounded-full bg-gradient-to-tr from-[#2775CA]/20 via-sky-300/20 to-indigo-300/20 blur-2xl" />

            <div className="gw-card-hover relative rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-xl shadow-slate-900/5 p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#2775CA]">
                    Instant Settlement Rail
                  </span>
                  <h2 className="text-lg font-bold text-slate-950 mt-0.5">
                    Lock Conditional Escrow
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-sky-50 text-[#2775CA] text-xs font-semibold border border-sky-200/70">
                  Zero Gas • 24/7
                </span>
              </div>

              <form onSubmit={handleLockEscrow} className="space-y-4">
                <div className="group rounded-2xl bg-slate-50/90 hover:bg-sky-50/40 border border-slate-200/90 hover:border-[#2775CA]/40 focus-within:border-[#2775CA] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#2775CA]/10 p-4 transition-all duration-200">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-1.5">
                    <span>Escrow Amount</span>
                    <span>1:1 USD Backed</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 flex-1">
                      <span className="text-2xl font-bold text-slate-400 group-focus-within:text-[#2775CA] transition-colors">
                        {USD}
                      </span>
                      <input
                        type="number"
                        step="0.0001"
                        value={escrowAmt}
                        onChange={(e) => setEscrowAmt(e.target.value)}
                        className="w-full bg-transparent text-2xl font-bold font-mono tabular-nums text-slate-950 focus:outline-none"
                        required
                      />
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs">
                      <span className="h-2 w-2 rounded-full bg-[#2775CA]" />
                      GW-USD
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      From Buyer Agent
                    </label>
                    <input
                      value={buyerId}
                      onChange={(e) => setBuyerId(e.target.value)}
                      className="w-full rounded-xl bg-white border border-slate-300 hover:border-slate-400 focus:border-[#2775CA] focus:ring-4 focus:ring-[#2775CA]/10 focus:outline-none px-3.5 py-2.5 text-sm text-slate-900 transition-all"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      To Service Provider
                    </label>
                    <input
                      value={sellerId}
                      onChange={(e) => setSellerId(e.target.value)}
                      className="w-full rounded-xl bg-white border border-slate-300 hover:border-slate-400 focus:border-[#2775CA] focus:ring-4 focus:ring-[#2775CA]/10 focus:outline-none px-3.5 py-2.5 text-sm text-slate-900 transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Deliverable / Task Reference
                  </label>
                  <input
                    value={taskRef}
                    onChange={(e) => setTaskRef(e.target.value)}
                    className="w-full rounded-xl bg-white border border-slate-300 hover:border-slate-400 focus:border-[#2775CA] focus:ring-4 focus:ring-[#2775CA]/10 focus:outline-none px-3.5 py-2.5 text-sm text-slate-900 transition-all"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={locking}
                  className="gw-tactile gw-shimmer-btn group w-full py-3.5 rounded-full bg-[#2775CA] hover:bg-[#1E60A8] disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-[#2775CA]/25 hover:shadow-xl hover:shadow-[#2775CA]/30 flex items-center justify-center gap-2"
                >
                  <span>{locking ? "Encrypting & Locking..." : "Lock Funds in Escrow"}</span>
                  <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section id="transparency" className="max-w-7xl mx-auto px-6 -mt-6 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="gw-card-hover group rounded-3xl bg-white border border-slate-200/90 shadow-lg shadow-slate-900/5 p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Vault Reserves
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 group-hover:scale-150 transition-transform" />
            </div>
            <div className="text-3xl font-bold font-mono tabular-nums text-slate-950 mt-2">
              {USD + totalLiquidity.toFixed(4)}
            </div>
            <div className="text-xs text-emerald-700 font-medium mt-1.5">
              100% segregated &amp; redeemable 1:1
            </div>
          </div>

          <div className="gw-card-hover group rounded-3xl bg-white border border-slate-200/90 shadow-lg shadow-slate-900/5 p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Escrow Held
              </span>
              <span className="h-2 w-2 rounded-full bg-[#2775CA] group-hover:scale-150 transition-transform" />
            </div>
            <div className="text-3xl font-bold font-mono tabular-nums text-[#2775CA] mt-2">
              {USD + totalLocked.toFixed(4)}
            </div>
            <div className="text-xs text-slate-500 mt-1.5">
              {lockedCount} conditional contracts awaiting proof
            </div>
          </div>

          <div className="gw-card-hover group rounded-3xl bg-white border border-slate-200/90 shadow-lg shadow-slate-900/5 p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Cryptographic Attestation
              </span>
              <span className="h-2 w-2 rounded-full bg-sky-400 group-hover:scale-150 transition-transform" />
            </div>
            <div className="text-2xl font-bold text-slate-950 mt-2">
              {audit ? String(audit.blocks) + " Signed Blocks" : "Verifying..."}
            </div>
            {audit && (
              <button
                type="button"
                onClick={handleCopyHash}
                className="gw-tactile text-xs font-mono text-[#2775CA] hover:underline mt-1.5 inline-block"
              >
                {copiedHash ? "Copied full SHA-256 hash!" : "Proof: " + audit.head_hash.slice(0, 14) + "…"}
              </button>
            )}
          </div>

          <div className="gw-card-hover group rounded-3xl bg-white border border-slate-200/90 shadow-lg shadow-slate-900/5 p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Research Intelligence
              </span>
              <span className="h-2 w-2 rounded-full bg-indigo-500 group-hover:scale-150 transition-transform" />
            </div>
            <div className="text-3xl font-bold font-mono tabular-nums text-slate-950 mt-2">
              {papers.length}
            </div>
            <div className="text-xs text-slate-500 mt-1.5">
              Live arXiv cryptography &amp; agent papers
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-12 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-full w-fit">
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setActiveTab("settlements");
              }}
              className={
                activeTab === "settlements"
                  ? "gw-tactile px-5 py-2 rounded-full bg-white text-slate-950 text-sm font-semibold shadow-2xs"
                  : "gw-tactile px-5 py-2 rounded-full text-slate-600 hover:text-slate-950 text-sm font-medium"
              }
            >
              Settlement Ledger ({escrows.length})
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setActiveTab("agents");
              }}
              className={
                activeTab === "agents"
                  ? "gw-tactile px-5 py-2 rounded-full bg-white text-slate-950 text-sm font-semibold shadow-2xs"
                  : "gw-tactile px-5 py-2 rounded-full text-slate-600 hover:text-slate-950 text-sm font-medium"
              }
            >
              Agent Mandates ({agents.length})
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setActiveTab("research");
              }}
              className={
                activeTab === "research"
                  ? "gw-tactile px-5 py-2 rounded-full bg-white text-slate-950 text-sm font-semibold shadow-2xs"
                  : "gw-tactile px-5 py-2 rounded-full text-slate-600 hover:text-slate-950 text-sm font-medium"
              }
            >
              Research Feed ({papers.length})
            </button>
          </div>

          {activeTab === "settlements" && (
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              {["ALL", "LOCKED", "SETTLED"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => {
                    triggerHaptic("light");
                    setEscrowFilter(filter);
                  }}
                  className={
                    escrowFilter === filter
                      ? "gw-tactile px-3.5 py-1.5 rounded-full bg-[#2775CA] text-white shadow-2xs"
                      : "gw-tactile px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:border-[#2775CA]/40 hover:text-[#2775CA]"
                  }
                >
                  {filter}
                </button>
              ))}
            </div>
          )}

          {activeTab === "agents" && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setShowAgentModal(true);
              }}
              className="gw-tactile gw-shimmer-btn px-4 py-2 rounded-full bg-[#2775CA] hover:bg-[#1E60A8] text-white text-xs font-semibold w-fit shadow-xs"
            >
              + Add Agent Mandate
            </button>
          )}

          {activeTab === "research" && (
            <button
              type="button"
              disabled={scraping}
              onClick={() => void handleScrape()}
              className="gw-tactile gw-shimmer-btn px-4 py-2 rounded-full bg-[#2775CA] hover:bg-[#1E60A8] disabled:opacity-50 text-white text-xs font-semibold w-fit shadow-xs"
            >
              {scraping ? "Syncing arXiv..." : "Sync Latest arXiv Papers"}
            </button>
          )}
        </div>

        {activeTab === "settlements" && (
          <section className="rounded-3xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
            {filteredEscrows.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <p className="text-base font-semibold text-slate-900">No settlement transactions yet</p>
                <p className="text-sm text-slate-500">
                  Use the Instant Settlement Rail above to lock a sub-cent payment between agents.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredEscrows.map((esc) => (
                  <div
                    key={esc.id}
                    className="group p-5 sm:px-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-sky-50/40 transition-colors duration-200"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-semibold text-slate-950">{esc.buyer_id}</span>
                        <span className="text-slate-400 inline-block transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#2775CA]">
                          →
                        </span>
                        <span className="font-semibold text-[#2775CA]">{esc.seller_id}</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 group-hover:bg-white text-slate-600 font-medium border border-transparent group-hover:border-slate-200 transition-colors">
                          {esc.task_ref}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 font-mono">
                        Contract {esc.id.slice(0, 12)} • {esc.created_at.slice(0, 19).replace("T", " ")} UTC
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-base font-bold text-slate-950">
                          {USD + esc.amount_usd.toFixed(4)}
                        </div>
                        <div className="text-[11px] text-slate-400">GW-USD</div>
                      </div>

                      {esc.status === "LOCKED" ? (
                        <button
                          type="button"
                          disabled={releasingId === esc.id}
                          onClick={() => void handleReleaseEscrow(esc.id)}
                          className="gw-tactile gw-shimmer-btn px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-semibold shadow-2xs hover:shadow-md hover:shadow-amber-500/25"
                        >
                          {releasingId === esc.id ? "Settling..." : "Verify & Release"}
                        </button>
                      ) : (
                        <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                          Settled
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "agents" && (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {agents.length === 0 ? (
              <div className="col-span-full rounded-3xl bg-white border border-slate-200 p-12 text-center space-y-3">
                <p className="text-base font-semibold text-slate-900">No agent vaults registered</p>
                <p className="text-sm text-slate-500">
                  Click Seed 3-Agent Swarm in the hero or add a custom mandate to begin.
                </p>
              </div>
            ) : (
              agents.map((a) => {
                const total = a.balance_usd + a.locked_usd;
                const lockedPct = total > 0 ? Math.min(100, Math.round((a.locked_usd / total) * 100)) : 0;
                return (
                  <div
                    key={a.id}
                    className="gw-card-hover group rounded-3xl bg-white border border-slate-200/90 p-6 shadow-2xs space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-sky-50 border border-sky-200 group-hover:bg-[#2775CA] group-hover:text-white group-hover:border-[#2775CA] flex items-center justify-center font-bold text-sm text-[#2775CA] transition-colors duration-200">
                          {a.id.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-950 text-sm group-hover:text-[#2775CA] transition-colors">
                            {a.id}
                          </h3>
                          <span
                            className={
                              a.role === "buyer"
                                ? "inline-block mt-0.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-[#2775CA]"
                                : "inline-block mt-0.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700"
                            }
                          >
                            {a.role === "buyer" ? "Buyer Treasury" : "Service Provider"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 font-mono tabular-nums">
                      <div>
                        <div className="text-[11px] font-sans text-slate-500">Available Balance</div>
                        <div className="text-lg font-bold text-slate-950">
                          {USD + a.balance_usd.toFixed(4)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] font-sans text-slate-500">In Escrow</div>
                        <div className="text-lg font-bold text-[#2775CA]">
                          {USD + a.locked_usd.toFixed(4)}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>Per-Tx Spend Cap: {USD + a.mandate_cap_usd.toFixed(2)}</span>
                        <span>{lockedPct}% locked</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-[#2775CA] group-hover:bg-sky-500 rounded-full transition-all duration-300"
                          style={{ width: String(lockedPct) + "%" }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}

        {activeTab === "research" && (
          <section className="space-y-4">
            <input
              value={paperQuery}
              onChange={(e) => setPaperQuery(e.target.value)}
              placeholder="Search indexed cryptography & multi-agent papers..."
              className="w-full max-w-md rounded-full bg-white border border-slate-300 hover:border-slate-400 focus:border-[#2775CA] focus:ring-4 focus:ring-[#2775CA]/10 focus:outline-none px-5 py-2.5 text-sm text-slate-900 transition-all"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredPapers.map((p) => (
                <article
                  key={p.id}
                  className="gw-card-hover group rounded-3xl bg-white border border-slate-200/90 p-6 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-3 py-0.5 rounded-full bg-sky-50 text-[#2775CA] font-semibold">
                      {p.category}
                    </span>
                    <span className="text-slate-400 font-mono">{p.published.slice(0, 10)}</span>
                  </div>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => triggerHaptic("light")}
                    className="block text-base font-bold text-slate-950 group-hover:text-[#2775CA] leading-snug transition-colors"
                  >
                    {p.title}
                  </a>
                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">{p.summary}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-7 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div aria-hidden="true" className="gw-blob-1 pointer-events-none absolute -right-16 -top-20 h-64 w-64 bg-[#2775CA]/25 blur-3xl" />

          <div className="relative space-y-1.5 max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Built for Developers
            </span>
            <h2 className="text-xl font-bold tracking-tight">
              Connect any autonomous worker via standard HTTP
            </h2>
            <p className="text-sm text-slate-300">
              OpenClaw, LangGraph, CrewAI, and custom Python agents can lock and release dollar escrows in one API call.
            </p>
          </div>

          <div className="relative flex items-center gap-3 bg-slate-950/90 border border-white/10 hover:border-sky-400/30 rounded-2xl px-4 py-3 max-w-full overflow-x-auto transition-colors">
            <code className="text-xs font-mono text-sky-300 whitespace-nowrap">{curlSnippet}</code>
            <button
              type="button"
              onClick={handleCopyCurl}
              className="gw-tactile gw-shimmer-btn shrink-0 px-3.5 py-1.5 rounded-full bg-[#2775CA] hover:bg-[#1E60A8] text-xs font-semibold text-white"
            >
              {copiedCurl ? "Copied" : "Copy"}
            </button>
          </div>
        </section>
      </main>

      {showAgentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-950">Provision Agent Mandate</h3>
                <p className="text-xs text-slate-500">Set encrypted vault balance and per-transaction cap</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setShowAgentModal(false);
                }}
                className="gw-tactile h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAgent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Agent Identifier</label>
                <input
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 focus:border-[#2775CA] focus:ring-4 focus:ring-[#2775CA]/10 focus:outline-none px-3.5 py-2.5 text-sm transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Network Role</label>
                <select
                  value={agentRole}
                  onChange={(e) => setAgentRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 focus:border-[#2775CA] focus:ring-4 focus:ring-[#2775CA]/10 focus:outline-none px-3.5 py-2.5 text-sm bg-white transition-all"
                >
                  <option value="buyer">Buyer Treasury (Spends Funds)</option>
                  <option value="provider">Service Provider (Receives Payouts)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Initial Deposit ({USD})
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={balanceUsd}
                    onChange={(e) => setBalanceUsd(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 focus:border-[#2775CA] focus:ring-4 focus:ring-[#2775CA]/10 focus:outline-none px-3.5 py-2.5 text-sm font-mono transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Max Cap / Tx ({USD})
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={capUsd}
                    onChange={(e) => setCapUsd(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 focus:border-[#2775CA] focus:ring-4 focus:ring-[#2775CA]/10 focus:outline-none px-3.5 py-2.5 text-sm font-mono transition-all"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic("light");
                    setShowAgentModal(false);
                  }}
                  className="gw-tactile px-4 py-2.5 rounded-full text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="gw-tactile gw-shimmer-btn px-6 py-2.5 rounded-full bg-[#2775CA] hover:bg-[#1E60A8] text-white text-sm font-semibold shadow-sm"
                >
                  Commit Mandate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
