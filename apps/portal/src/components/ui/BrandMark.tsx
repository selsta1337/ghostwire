export function GhostWireMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="8"
        fill="#0C0E14"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1.2"
      />
      <path
        d="M9 12.5H20.5L27 18L20.5 23.5H9"
        stroke="#7C3AED"
        strokeWidth="2.1"
        strokeLinecap="square"
      />
      <path
        d="M9 18H22.5"
        stroke="#22D3EE"
        strokeWidth="2.1"
        strokeLinecap="square"
      />
      <circle cx="25.5" cy="18" r="2.2" fill="#22D3EE" />
      <circle cx="11.5" cy="12.5" r="1.7" fill="#F8FAFC" />
      <circle cx="11.5" cy="23.5" r="1.7" fill="#F8FAFC" />
    </svg>
  );
}

export function GhostWireLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3 select-none">
      <GhostWireMark className={compact ? "h-7 w-7" : "h-8 w-8"} />
      <span className="flex items-center gap-2">
        <span className="font-semibold tracking-[0.16em] text-sm sm:text-base text-slate-50">
          GHOSTWIRE
        </span>
        {!compact && (
          <span className="hidden xl:inline-block text-[10px] font-mono tracking-widest uppercase px-2 py-0.5 rounded border border-white/10 bg-white/[0.03] text-cyan-300">
            x402 CLEARING
          </span>
        )}
      </span>
    </span>
  );
}
