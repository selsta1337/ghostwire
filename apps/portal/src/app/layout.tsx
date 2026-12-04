import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Baskervville, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CookieManager } from "@/components/ui/CookieManager";
import { CommandPalette } from "@/components/navigation/CommandPalette";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const baskervville = Baskervville({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GHOSTWIRE — The Financial Operating System for AI Agents",
    template: "%s | GHOSTWIRE",
  },
  description:
    "Identity, HTTP 402 payment authorization, programmable spend policies, and verifiable settlement infrastructure for autonomous AI agents.",
  openGraph: {
    title: "GHOSTWIRE — The Financial Operating System for AI Agents",
    description:
      "The infrastructure layer for autonomous AI payments, machine-to-machine commerce, and verifiable settlement.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${baskervville.variable} ${jetbrains.variable} dark`}
    >
      <body className="min-h-screen bg-[#050507] text-[#F8FAFC] font-sans antialiased selection:bg-[#7C3AED]/30 selection:text-cyan-200">
        {children}
        <CommandPalette />
        <CookieManager />
      </body>
    </html>
  );
}
