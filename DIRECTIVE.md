# GHOSTWIRE — ELITE PRODUCT DESIGN, UI/UX & FULL WEBSITE IMPLEMENTATION DIRECTIVE

## 1. ORGANIZATIONAL CONSCIOUSNESS & DESIGN STANDARD
Operate as a unified product organization combining Apple's hardware-grade interface discipline, an institutional clearinghouse, a cybersecurity infrastructure firm, an autonomous AI infrastructure pioneer, and a precision motion studio.
- **Mandate:** Build GhostWire as the foundational financial operating system for autonomous intelligence—commanding, minimal, cinematic, verifiable, and effortless to operate.
- **Anti-Patterns (Strictly Forbidden):** Generic SaaS templates, purple gradient card grids, cartoon robot mascots, cheap Web3 aesthetics, fake activity feeds, invented metrics, `href="#"` placeholders, or dead controls.

## 2. BRAND IDENTITY & DESIGN TOKENS
- **Product:** GHOSTWIRE
- **Primary Tagline:** THE FINANCIAL OPERATING SYSTEM FOR AI AGENTS.
- **Campaign Headline:** THE AGENT ECONOMY DOESN'T WAIT FOR HUMANS.
- **Hero Headlines:** "THE AGENT ECONOMY NEEDS A FINANCIAL SYSTEM." / "INTELLIGENCE CAN ACT. NOW IT CAN TRANSACT."
- **Color System:**
  - Near-Black Canvas: `#050507`
  - Graphite Surface: `#0C0E14`
  - Deep Charcoal Elevated: `#141821`
  - Primary Accent (Electric Violet): `#7C3AED`
  - Secondary Accent (Icy Cyan): `#22D3EE`
  - Crisp White Ink: `#F8FAFC`
  - Muted Silver Ink: `#94A3B8`
  - Architectural Hairline Border: `rgba(255, 255, 255, 0.08)`
- **Typography:** `Plus Jakarta Sans` (geometric UI & display), `Baskervville` (editorial contrast), `JetBrains Mono` (tabular balances, hashes, HTTP headers, SDK code).

## 3. COMPLETE ROUTE ARCHITECTURE (NEXT.JS APP ROUTER)
Every route below must be a real Next.js App Router page linked via `next/link` (never `href="#"`):
- **Public Marketing:** `/`, `/platform`, `/platform/agent-identity`, `/platform/agent-wallets`, `/platform/x402-payments`, `/platform/settlement`, `/platform/policy-engine`, `/platform/marketplace`, `/platform/analytics`, `/platform/security`, `/integrations`, `/integrations/x402`, `/integrations/developers`, `/pricing`, `/company`, `/company/about`, `/company/mission`, `/company/security`, `/company/careers`, `/company/contact`, `/company/brand`, `/resources`, `/resources/blog`, `/resources/changelog`, `/resources/roadmap`, `/cookies`, `/status`, `/contact`, `/404` (`not-found.tsx`).
- **Documentation (`/docs`):** `/docs`, `/docs/quickstart`, `/docs/agents`, `/docs/payments`, `/docs/settlement`, `/docs/api-reference`, `/docs/sdk`, `/docs/webhooks`, `/docs/security`.
- **Legal Center (`/legal` — All 13 Required):** `/legal`, `/legal/terms`, `/legal/privacy`, `/legal/cookies`, `/legal/acceptable-use`, `/legal/security`, `/legal/disclaimer`, `/legal/dpa`, `/legal/intellectual-property`, `/legal/api-terms`, `/legal/developer-terms`, `/legal/sla`, `/legal/subprocessors`, `/legal/open-source`.
- **Auth & System States:** `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/invite/[token]`, `/unauthorized`, `/maintenance`, `/500`, `error.tsx`, `loading.tsx`.
- **Authenticated Operations Console (`/app`):** `/app`, `/app/overview`, `/app/agents`, `/app/agents/register`, `/app/agents/[id]`, `/app/agents/[id]/activity`, `/app/agents/[id]/policies`, `/app/agents/[id]/wallet`, `/app/wallets`, `/app/payments`, `/app/payments/[id]`, `/app/settlements`, `/app/transactions`, `/app/marketplace`, `/app/marketplace/services`, `/app/marketplace/services/new`, `/app/analytics`, `/app/policies`, `/app/developers`, `/app/developers/api-keys`, `/app/developers/webhooks`, `/app/developers/logs`, `/app/developers/usage`, `/app/networks`, `/app/integrations`, `/app/team`, `/app/audit-logs`, `/app/settings`, `/app/settings/security`, `/app/settings/billing`, `/app/settings/notifications`, `/app/settings/organization`.

## 4. SECTION-BY-SECTION IMPLEMENTATION RULES
- **Global Public Navigation:** Left BrandMark; Center dropdowns (Platform, Solutions, Developers, Resources, Company) with keyboard/mouse/touch support; Right Documentation, Log in, Get started; smooth scroll compact state; mobile drawer.
- **Application Navigation:** Collapsible left sidebar with groups OVERVIEW, AGENT INFRASTRUCTURE, FINANCIAL OPERATIONS, DEVELOPER INFRASTRUCTURE, SYSTEM (persisted state, compact icon mode, hover tooltips, mobile drawer) + universal header (Breadcrumbs, Global Search, `Cmd/Ctrl + K` Command Palette, Notifications, Docs shortcut, Org switcher, User menu).
- **Homepage (16 Distinct Architectural Sections):** (1) Hero + interactive conceptual HTTP 402 Canvas/SVG lifecycle (`AGENT A -> HTTP 402 PAYMENT REQUIRED -> PAYMENT AUTHORIZATION -> GHOSTWIRE PAYMENT ENGINE -> PAYMENT VERIFICATION -> SETTLEMENT -> AGENT B RECEIVES PAYMENT`), (2) Financial infrastructure thesis, (3) Why agent payments require new infrastructure, (4) How GhostWire works, (5) Agent identity, (6) x402 payment architecture, (7) Autonomous settlement, (8) Programmable spending policies, (9) Agent marketplace, (10) Developer integration, (11) Infrastructure security, (12) Network architecture, (13) Documentation CTA, (14) Company mission, (15) Final conversion section, (16) Complete company footer with Cookie Settings trigger.
- **Platform Subpages:** Each page independently composed with breadcrumbs, hero, architecture visualizer, feature breakdown, interactive UI/simulator (clearly labeled `SIMULATION MODE` where simulated), API example matching real backend endpoints, security considerations, docs links, and CTA.
- **Truthfulness & Legal Integrity:** Source all entity/contact details from `src/config/company.ts` and pricing from `src/config/pricing.ts`. Never invent registration numbers, addresses, certifications, audits, or fake live transactions. Mark all 13 legal policies as structured first-draft documents requiring qualified legal counsel review before production launch.
- **Live Backend Wiring:** Connect `/app/*` operations views to `process.env.NEXT_PUBLIC_API_URL || "https://ghostwire1.onrender.com"` (`/agents`, `/escrows`, `/escrow/lock`, `/escrow/{id}/release`, `/research`, `/research/scrape`, `/ledger/verify`) with real loading, empty, populated, and error states.
