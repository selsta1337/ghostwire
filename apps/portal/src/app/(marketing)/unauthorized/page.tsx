import Link from "next/link";

export default function StatusErrorPage() {
  return (
    <div className="max-w-xl mx-auto px-6 py-28 text-center space-y-5">
      <div className="text-xs font-mono tracking-[0.24em] text-cyan-300">UNAUTHORIZED</div>
      <h1 className="text-3xl font-bold text-white">ACCESS RESTRICTED.</h1>
      <p className="text-sm text-slate-400">HTTP 403 — Credentials do not authorize access.</p>
      <Link href="/" className="inline-block px-5 py-2.5 rounded-lg bg-[#7C3AED] text-xs font-semibold text-white">Return home</Link>
    </div>
  );
}
