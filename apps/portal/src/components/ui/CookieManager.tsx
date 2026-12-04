"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export interface ConsentState {
  version: string;
  timestamp: string;
  essential: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

const STORAGE_KEY = "gw_cookie_consent_v1";
const CONSENT_VERSION = "2026.1";

export function openCookiePreferences() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("gw:open-cookie-preferences"));
  }
}

export function CookieManager() {
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [functional, setFunctional] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setShowBanner(true);
      } else {
        const parsed = JSON.parse(raw) as ConsentState;
        setFunctional(Boolean(parsed.functional));
        setAnalytics(Boolean(parsed.analytics));
        setMarketing(Boolean(parsed.marketing));
      }
    } catch {
      setShowBanner(true);
    }

    const handleOpen = () => {
      setShowModal(true);
    };
    window.addEventListener("gw:open-cookie-preferences", handleOpen);
    return () => window.removeEventListener("gw:open-cookie-preferences", handleOpen);
  }, []);

  function saveConsent(next: { functional: boolean; analytics: boolean; marketing: boolean }) {
    const record: ConsentState = {
      version: CONSENT_VERSION,
      timestamp: new Date().toISOString(),
      essential: true,
      functional: next.functional,
      analytics: next.analytics,
      marketing: next.marketing,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    setFunctional(next.functional);
    setAnalytics(next.analytics);
    setMarketing(next.marketing);
    setShowBanner(false);
    setShowModal(false);
  }

  return (
    <>
      {showBanner && !showModal && (
        <aside
          aria-label="Cookie consent banner"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-5xl rounded-2xl border border-white/12 bg-[#0C0E14]/95 backdrop-blur-xl p-5 sm:p-6 shadow-2xl"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-mono uppercase tracking-[0.18em] text-cyan-300">
                YOUR PRIVACY. YOUR CONTROL.
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                GhostWire uses essential technologies to operate the platform. Optional analytics and
                marketing technologies are used only according to your preferences. Review our{" "}
                <Link href="/legal/cookies" className="text-white underline hover:text-cyan-300">
                  Cookie Policy
                </Link>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => saveConsent({ functional: false, analytics: false, marketing: false })}
                className="px-4 py-2.5 rounded-lg border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-semibold text-slate-200 transition"
              >
                Reject optional
              </button>
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="px-4 py-2.5 rounded-lg border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-semibold text-slate-200 transition"
              >
                Customize preferences
              </button>
              <button
                type="button"
                onClick={() => saveConsent({ functional: true, analytics: true, marketing: true })}
                className="px-4 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white transition"
              >
                Accept all
              </button>
            </div>
          </div>
        </aside>
      )}

      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cookie preference center"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-xl rounded-2xl border border-white/12 bg-[#0C0E14] p-6 sm:p-7 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.18em] text-cyan-300">
                  PRIVACY PREFERENCE CENTER
                </p>
                <h2 className="text-xl font-semibold text-white mt-1">
                  YOUR PRIVACY. YOUR CONTROL.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close privacy preferences"
                className="h-8 w-8 rounded-lg border border-white/10 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-white/10 bg-[#141821] p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono font-semibold text-white">ESSENTIAL</div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Required for authentication, security, sessions, and core clearing functionality.
                  </p>
                </div>
                <span className="text-[11px] font-mono uppercase px-2.5 py-1 rounded bg-white/10 text-cyan-300">
                  Always Active
                </span>
              </div>

              {[
                {
                  key: "functional",
                  title: "FUNCTIONAL",
                  desc: "Used to remember user-selected interface settings such as sidebar state.",
                  checked: functional,
                  onChange: setFunctional,
                },
                {
                  key: "analytics",
                  title: "ANALYTICS",
                  desc: "Used to understand aggregated product usage. Off by default.",
                  checked: analytics,
                  onChange: setAnalytics,
                },
                {
                  key: "marketing",
                  title: "MARKETING",
                  desc: "Used for campaign measurement where applicable. Off by default.",
                  checked: marketing,
                  onChange: setMarketing,
                },
              ].map((cat) => (
                <label
                  key={cat.key}
                  className="rounded-xl border border-white/10 bg-[#141821] p-4 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-mono font-semibold text-white">{cat.title}</div>
                    <p className="text-xs text-slate-400 mt-0.5">{cat.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={cat.checked}
                    onChange={(e) => cat.onChange(e.target.checked)}
                    className="h-4 w-4 accent-[#7C3AED]"
                  />
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => saveConsent({ functional: false, analytics: false, marketing: false })}
                className="px-4 py-2 rounded-lg border border-white/15 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Reject optional
              </button>
              <button
                type="button"
                onClick={() => saveConsent({ functional, analytics, marketing })}
                className="px-5 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white"
              >
                Save preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
