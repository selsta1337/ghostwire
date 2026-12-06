export function GhostWireMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} transition-transform duration-300 hover:rotate-6 hover:scale-110` }
      aria-hidden="true"
    >
      <rect x="1.5" y="1.5" width="33" height="33" rx="8" fill="#050507" stroke="#2775CA" strokeWidth="1.8" />
      <path d="M7 6.5A7.5 7.5 0 0 0 7 21.5" stroke="#2775CA" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M17 6.5A7.5 7.5 0 0 1 17 21.5" stroke="#2775CA" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M12 8.5v15" stroke="#2775CA" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M14.5 11.2c0-1.4-1.1-2.2-2.5-2.2s-2.5.8-2.5 2.2 1.1 2 2.5 2.3 2.5 1 2.5 2.4-1.1 2.2-2.5 2.2-2.5-.9-2.5-2.3" stroke="#22D3EE" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function GhostWireLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3 select-none group cursor-pointer">
      <GhostWireMark className={compact ? "h-7 w-7" : "h-8 w-8"} />
      <span className="flex items-center gap-2.5">
        <span className="font-semibold tracking-[0.18em] text-sm sm:text-base text-slate-950 dark:text-slate-50 transition-colors group-hover:text-[#2775CA]">
          GHOSTWIRE
        </span>
        {!compact && (
          <span className="hidden xl:inline-block text-[10px] font-mono tracking-widest uppercase px-2 py-0.5 rounded border border-slate-300/60 dark:border-white/10 bg-slate-100 dark:bg-white/[0.03] text-[#2775CA] dark:text-cyan-300 transition-all group-hover:scale-105">
            x402 CLEARING
          </span>
        )}
      </span>
    </span>
  );
}
