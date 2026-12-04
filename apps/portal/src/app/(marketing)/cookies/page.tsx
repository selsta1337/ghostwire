"use client";

import { openCookiePreferences } from "@/components/ui/CookieManager";

export default function CookieCenterPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16 space-y-6">
      <div className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-300">PRIVACY PREFERENCE CENTER</div>
      <h1 className="text-3xl font-bold text-white">YOUR PRIVACY. YOUR CONTROL.</h1>
      <p className="text-sm text-slate-400 leading-relaxed">
        Essential storage technologies remain active to secure authentication sessions and clearing operations. Optional categories remain off unless explicitly enabled.
      </p>
      <button type="button" onClick={openCookiePreferences} className="px-5 py-3 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white">
        Open Cookie Preference Controls
      </button>
    </div>
  );
}
