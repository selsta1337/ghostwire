import { useCallback, useEffect, useState, type FormEvent } from "react";

const API_BASE = import.meta.env.VITE_API_URL
  ? String(import.meta.env.VITE_API_URL)
  : "https://ghostwire1.onrender.com";

const USD = String.fromCharCode(36);

type HapticStyle = "light" | "medium" | "success" | "error";

function triggerHaptic(style: HapticStyle) {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  if (style === "light") navigator.vibrate(8);
  else if (style === "medium") navigator.vibrate(18);
  else if (style === "success") navigator.vibrate([12, 35, 22]);
  else navigator.vibrate([35, 30, 35]);
}

interface UserSession {
  userId: string;
  email: string;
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
  const [currentUser, setCurrentUser] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem("gw_user");
    return saved ? (JSON.parse(saved) as UserSession) : null;
  });
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authError, setAuthError] = useState<string>("");
  const [authLoading, setAuthLoading] = useState<boolean>(false);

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
    if (!currentUser) return;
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
  }, [currentUser]);

  async function handleAuth(e: FormEvent) {
    e.preventDefault();
    triggerHaptic("medium");
    setAuthError("");
    setAuthLoading(true);
    const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
    try {
      const res = await fetch(API_BASE + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      const data = await res.json() as { user_id?: string; email?: string; detail?: string };
      if (res.ok && data.user_id) {
        triggerHaptic("success");
        const session = { userId: data.user_id, email: data.email ?? authEmail };
        setCurrentUser(session);
        localStorage.setItem("gw_user", JSON.stringify(session));
        void syncAll();
      } else {
        triggerHaptic("error");
        setAuthError(data.detail ?? "Authentication failed");
      }
    } catch {
      triggerHaptic("error");
      setAuthError("Network connection error");
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    triggerHaptic("light");
    setCurrentUser(null);
    localStorage.removeItem("gw_user");
  }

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

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden font-sans">
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="gw-blob-1 absolute -top-32 -left-32 h-[500px] w-[500px] bg-[#2775CA]/20 blur-3xl" />
          <div className="gw-blob-2 absolute bottom-0 right-0 h-[500px] w-[500px] bg-cyan-500/15 blur-3xl" />
        </div>

        <div className="relative w-full max-w-md rounded-3xl bg-slate-900/90 backdrop-blur-xl border border-white/10 shadow-2xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex h-12 w-12 rounded-2xl bg-[#2775CA]/20 border border-[#2775CA]/40 items-center justify-center text-[#2775CA] font-bold text-xl shadow-lg mb-1">
              GW
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {authMode === "login" ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="text-xs text-slate-400">
              {authMode === "login" ? "Log in to manage your Ghostwire autonomous vaults" : "Sign up to provision your enterprise AI agent rails"}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {authError && (
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs text-center">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-[#2775CA] focus:ring-4 focus:ring-[#2775CA]/25 focus:outline-none px-4 py-3 text-sm text-white placeholder-slate-600 transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-[#2775CA] focus:ring-4 focus:ring-[#2775CA]/25 focus:outline-none px-4 py-3 text-sm text-white placeholder-slate-600 transition-all"
                required
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="gw-tactile gw-shimmer-btn w-full py-3.5 rounded-2xl bg-[#2775CA] hover:bg-[#1E60A8] disabled:opacity-50 text-white font-semibold text-sm shadow-lg shadow-[#2775CA]/30 transition-all"
            >
              {authLoading ? "Authenticating..." : authMode === "login" ? "Sign In to Vaults" : "Create Account"}
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setAuthMode(authMode === "login" ? "signup" : "login");
                setAuthError("");
              }}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              {authMode === "login" ? "Don't have an account? Sign up" : "Already have an account? Log in"}
            </button>
          </div>
        </div>
      </div>
    );
  }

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
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-xs text-slate-700 font-mono">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>{currentUser.email}</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="gw-tactile px-3.5 py-1.5 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold"
            >
              Sign Out
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setShowAgentModal(true);
              }}
              className="gw-tactile gw-shimmer-btn px-4 py-2 rounded-full bg-[#2775CA] hover:bg-[#1E60A8] text-white text-sm font-semibold shadow-sm"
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
                className="gw-tactile gw-shimmer-btn group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-white text-sm font-semibold shadow-sm"
              >
                <span>{seeding ? "Provisioning Swarm..." : "Seed 3-Agent Swarm"}</span>
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </button>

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
            <div className="gw-card-hover relative rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-xl p-6 sm:p-7 space-y-5">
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
                <div className="group rounded-2xl bg-slate-50/90 hover:bg-sky-50/40 border border-slate-200/90 p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-1.5">
                    <span>Escrow Amount</span>
                    <span>1:1 USD Backed</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 flex-1">
                      <span className="text-2xl font-bold text-slate-400">{USD}</span>
                      <input
                        type="number"
                        step="0.0001"
                        value={escrowAmt}
                        onChange={(e) => setEscrowAmt(e.target.value)}
                        className="w-full bg-transparent text-2xl font-bold font-mono tabular-nums text-slate-950 focus:outline-none"
                        required
                      />
                    </div>
                    <span className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800">
                      GW-USD
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">From Buyer Agent</label>
                    <input
                      value={buyerId}
                      onChange={(e) => setBuyerId(e.target.value)}
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#2775CA]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">To Service Provider</label>
                    <input
                      value={sellerId}
                      onChange={(e) => setSellerId(e.target.value)}
                      className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#2775CA]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Deliverable / Task Reference</label>
                  <input
                    value={taskRef}
                    onChange={(e) => setTaskRef(e.target.value)}
                    className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#2775CA]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={locking}
                  className="gw-tactile gw-shimmer-btn w-full py-3.5 rounded-full bg-[#2775CA] hover:bg-[#1E60A8] disabled:opacity-50 text-white font-semibold text-sm shadow-md"
                >
                  {locking ? "Encrypting & Locking..." : "Lock Funds in Escrow"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-12 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-full w-fit">
            <button
              type="button"
              onClick={() => setActiveTab("settlements")}
              className={
                activeTab === "settlements"
                  ? "gw-tactile px-5 py-2 rounded-full bg-white text-slate-950 text-sm font-semibold shadow-2xs"
                  : "gw-tactile px-5 py-2 rounded-full text-slate-600 text-sm font-medium"
              }
            >
              Settlement Ledger ({escrows.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("agents")}
              className={
                activeTab === "agents"
                  ? "gw-tactile px-5 py-2 rounded-full bg-white text-slate-950 text-sm font-semibold shadow-2xs"
                  : "gw-tactile px-5 py-2 rounded-full text-slate-600 text-sm font-medium"
              }
            >
              Agent Mandates ({agents.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("research")}
              className={
                activeTab === "research"
                  ? "gw-tactile px-5 py-2 rounded-full bg-white text-slate-950 text-sm font-semibold shadow-2xs"
                  : "gw-tactile px-5 py-2 rounded-full text-slate-600 text-sm font-medium"
              }
            >
              Research Feed ({papers.length})
            </button>
          </div>
        </div>

        {activeTab === "settlements" && (
          <section className="rounded-3xl bg-white border border-slate-200/95 shadow-xs overflow-hidden">
            {filteredEscrows.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <p className="text-base font-semibold text-slate-900">No settlement transactions yet</p>
                <p className="text-sm text-slate-500">Lock a sub-cent payment between agents to begin.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredEscrows.map((esc) => (
                  <div key={esc.id} className="p-5 sm:px-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-semibold text-slate-950">{esc.buyer_id}</span>
                        <span>→</span>
                        <span className="font-semibold text-[#2775CA]">{esc.seller_id}</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">{esc.task_ref}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-base font-bold text-slate-950">{USD + esc.amount_usd.toFixed(4)}</div>
                      </div>
                      {esc.status === "LOCKED" ? (
                        <button
                          type="button"
                          onClick={() => void handleReleaseEscrow(esc.id)}
                          className="gw-tactile px-4 py-2 rounded-full bg-amber-500 text-white text-xs font-semibold"
                        >
                          Verify & Release
                        </button>
                      ) : (
                        <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">Settled</span>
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
            {agents.map((a) => (
              <div key={a.id} className="gw-card-hover rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
                <div className="font-bold text-slate-950 text-base">{a.id}</div>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 font-mono">
                  <div>
                    <div className="text-xs text-slate-500">Balance</div>
                    <div className="text-lg font-bold">{USD + a.balance_usd.toFixed(4)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Locked</div>
                    <div className="text-lg font-bold text-[#2775CA]">{USD + a.locked_usd.toFixed(4)}</div>
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}

        {activeTab === "research" && (
          <section className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {papers.map((p) => (
                <article key={p.id} className="gw-card-hover rounded-3xl bg-white border border-slate-200 p-6 space-y-2.5">
                  <a href={p.url} target="_blank" rel="noreferrer" className="text-base font-bold text-slate-950 hover:text-[#2775CA]">
                    {p.title}
                  </a>
                  <p className="text-sm text-slate-600 line-clamp-3">{p.summary}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
