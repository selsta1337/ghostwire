import Link from "next/link";
import { GhostWireLogo } from "@/components/ui/BrandMark";

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-[#050507] text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#0C0E14] p-8 space-y-6">
        <Link href="/"><GhostWireLogo compact /></Link>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Create Infrastructure Account</h1>
          <p className="text-xs text-slate-400">Provision an organization workspace for autonomous agent clearing.</p>
        </div>
        <div className="space-y-3">
          <input type="email" placeholder="operator@organization.com" className="w-full rounded-lg border border-white/12 bg-[#050507] px-3.5 py-2.5 text-sm text-white" />
          <input type="password" placeholder="••••••••••••••••" className="w-full rounded-lg border border-white/12 bg-[#050507] px-3.5 py-2.5 text-sm text-white" />
          <Link href="/app" className="block w-full text-center py-3 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white transition">Create Organization</Link>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/[0.08]">
          <Link href="/login" className="hover:text-white">Log in</Link>
          <Link href="/signup" className="hover:text-white">Sign up</Link>
          <Link href="/forgot-password" className="hover:text-white">Forgot password</Link>
        </div>
      </div>
    </div>
  );
}
