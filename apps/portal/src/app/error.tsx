"use client";

import Link from "next/link";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-screen bg-[#050507] text-white flex items-center justify-center px-6">
      <div className="max-w-lg w-full rounded-2xl border border-white/12 bg-[#0C0E14] p-8 text-center space-y-5">
        <div className="text-xs font-mono tracking-[0.24em] text-rose-400">HTTP 500</div>
        <h1 className="text-2xl sm:text-3xl font-bold">INTERNAL SYSTEM FAILURE.</h1>
        <p className="text-sm text-slate-400">{error.message || "An unexpected fault occurred in the interface runtime."}</p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button type="button" onClick={reset} className="px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white">
            Retry view
          </button>
          <Link href="/" className="px-5 py-2.5 rounded-lg border border-white/15 text-xs font-semibold text-slate-200">
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
