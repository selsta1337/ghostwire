"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
export default function InvitePage() {
  const params = useParams<{ token: string }>();
  const token = typeof params?.token === "string" ? params.token : "pending";
  return (
    <div className="min-h-screen bg-[#050507] text-white flex items-center justify-center px-6">
      <div className="max-w-md w-full rounded-2xl border border-white/12 bg-[#0C0E14] p-8 space-y-5">
        <div className="text-xs font-mono text-cyan-300">OPERATOR INVITATION</div>
        <h1 className="text-2xl font-bold">Accept Workspace Access</h1>
        <p className="text-xs font-mono text-slate-400 break-all">Token: {token}</p>
        <Link href="/app" className="block w-full text-center py-3 rounded-lg bg-[#7C3AED] text-xs font-semibold text-white">Join Operations Console</Link>
      </div>
    </div>
  );
}
