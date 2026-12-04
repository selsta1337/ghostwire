"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NotFoundPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#050507] text-white flex items-center justify-center px-6">
      <div className="max-w-xl w-full text-center space-y-7">
        <div className="mx-auto w-44 h-24 flex items-center justify-center">
          <svg viewBox="0 0 220 90" className="w-full h-full" fill="none" aria-hidden="true">
            <line x1="20" y1="45" x2="88" y2="45" stroke="#7C3AED" strokeWidth="2" />
            <line x1="132" y1="45" x2="200" y2="45" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeDasharray="4 4" />
            <circle cx="88" cy="45" r="6" fill="#7C3AED" />
            <circle cx="132" cy="45" r="6" stroke="#22D3EE" strokeWidth="2" />
          </svg>
        </div>
        <div className="space-y-2">
          <div className="text-xs font-mono tracking-[0.28em] text-cyan-300">ERROR 404</div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">CONNECTION NOT FOUND.</h1>
          <p className="text-sm sm:text-base text-slate-400">
            The requested signal does not resolve to an active destination.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white transition">
            Return home
          </Link>
          <Link href="/app" className="px-5 py-2.5 rounded-lg border border-white/15 hover:border-white/30 text-xs font-semibold text-white transition">
            Open dashboard
          </Link>
          <button type="button" onClick={() => router.back()} className="px-5 py-2.5 rounded-lg border border-white/15 hover:border-white/30 text-xs font-semibold text-slate-300 transition">
            Go back
          </button>
          <Link href="/docs" className="px-5 py-2.5 rounded-lg border border-white/15 hover:border-white/30 text-xs font-semibold text-cyan-300 transition">
            Search documentation
          </Link>
        </div>
      </div>
    </div>
  );
}
