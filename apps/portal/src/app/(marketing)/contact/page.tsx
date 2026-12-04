"use client";

import { useState, type FormEvent } from "react";
import { COMPANY_CONFIG } from "@/config/company";

export default function ContactPage() {
  const [category, setCategory] = useState("business");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-16 space-y-10">
      <div className="space-y-3">
        <div className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-300">CONTACT</div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white">Connect with GhostWire</h1>
        <p className="text-sm text-slate-400">
          Direct routing for business inquiries ({COMPANY_CONFIG.businessEmail}), technical support ({COMPANY_CONFIG.supportEmail}), and security disclosures ({COMPANY_CONFIG.securityEmail}).
        </p>
      </div>
      {submitted ? (
        <div className="rounded-2xl border border-cyan-500/30 bg-[#0C0E14] p-6 space-y-2">
          <div className="text-xs font-mono text-cyan-300">INQUIRY LOGGED</div>
          <p className="text-sm text-slate-300">Your {category} inquiry has been recorded for routing.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-white/12 bg-[#0C0E14] p-6 space-y-4">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-white/12 bg-[#050507] px-3.5 py-2.5 text-sm text-white">
            <option value="business">Business &amp; Enterprise Infrastructure</option>
            <option value="support">Technical Support</option>
            <option value="security">Security Disclosure</option>
          </select>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="operator@organization.com" className="w-full rounded-lg border border-white/12 bg-[#050507] px-3.5 py-2.5 text-sm text-white" />
          <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your autonomous agent volume or inquiry..." className="w-full rounded-lg border border-white/12 bg-[#050507] px-3.5 py-2.5 text-sm text-white" />
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white">Submit Inquiry</button>
        </form>
      )}
    </div>
  );
}
