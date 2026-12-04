export interface NavItem {
  label: string;
  href: string;
  description: string;
  category: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const PUBLIC_NAV_GROUPS: NavGroup[] = [
  {
    label: "Platform",
    items: [
      { label: "Platform Overview", href: "/platform", description: "End-to-end financial architecture for autonomous agents", category: "Core" },
      { label: "Agent Identity", href: "/platform/agent-identity", description: "Cryptographic identity, ownership, and lifecycle attestation", category: "Core" },
      { label: "Agent Wallets", href: "/platform/agent-wallets", description: "Programmable signers, vault custody, and spend mandates", category: "Core" },
      { label: "x402 Payments", href: "/platform/x402-payments", description: "Machine-native HTTP 402 payment challenges and receipts", category: "Protocol" },
      { label: "Settlement Engine", href: "/platform/settlement", description: "Deterministic verification, reconciliation, and finality", category: "Protocol" },
      { label: "Policy Engine", href: "/platform/policy-engine", description: "Granular spend caps, counterparty allowlists, and human gates", category: "Governance" },
      { label: "Agent Marketplace", href: "/platform/marketplace", description: "Discover and pay verified autonomous service providers", category: "Ecosystem" },
      { label: "Payment Intelligence", href: "/platform/analytics", description: "Real-time clearing telemetry and treasury observability", category: "Operations" },
      { label: "Security Architecture", href: "/platform/security", description: "AES-256-GCM vault isolation and HMAC-SHA256 audit chains", category: "Governance" },
    ],
  },
  {
    label: "Solutions",
    items: [
      { label: "Integration Ecosystem", href: "/integrations", description: "Connect multi-agent frameworks, facilitators, and rails", category: "Ecosystem" },
      { label: "x402 Protocol Integration", href: "/integrations/x402", description: "Monetize any HTTP endpoint for autonomous buyers", category: "Protocol" },
      { label: "Developer Infrastructure", href: "/integrations/developers", description: "SDKs, webhooks, idempotency, and sandbox environments", category: "Engineering" },
      { label: "Pricing & Fee Transparency", href: "/pricing", description: "Clear tier structures and pass-through fee schedules", category: "Commercial" },
    ],
  },
  {
    label: "Developers",
    items: [
      { label: "Documentation Home", href: "/docs", description: "Guides, architecture specs, and integration references", category: "Docs" },
      { label: "Quickstart Guide", href: "/docs/quickstart", description: "Provision an agent vault and lock an escrow in minutes", category: "Docs" },
      { label: "x402 Payment Spec", href: "/docs/payments", description: "HTTP 402 headers, signatures, and retry semantics", category: "Protocol" },
      { label: "REST API Reference", href: "/docs/api-reference", description: "Live endpoints, schemas, and authentication headers", category: "Reference" },
      { label: "SDK Documentation", href: "/docs/sdk", description: "TypeScript and Python client libraries for agent swarms", category: "Reference" },
      { label: "Infrastructure Status", href: "/status", description: "Live clearinghouse and settlement node availability", category: "Operations" },
    ],
  },
  {
    label: "Resources",
    items: [
      { label: "Resources Hub", href: "/resources", description: "Technical papers, architecture briefs, and updates", category: "Library" },
      { label: "Blog & Announcements", href: "/resources/blog", description: "Engineering essays on the autonomous agent economy", category: "Library" },
      { label: "Product Changelog", href: "/resources/changelog", description: "Protocol releases, API additions, and security updates", category: "Updates" },
      { label: "Product Roadmap", href: "/resources/roadmap", description: "Upcoming settlement networks and governance capabilities", category: "Updates" },
    ],
  },
  {
    label: "Company",
    items: [
      { label: "Company Overview", href: "/company", description: "Institutional financial infrastructure for AI systems", category: "Organization" },
      { label: "About GhostWire", href: "/company/about", description: "Our thesis, engineering discipline, and principles", category: "Organization" },
      { label: "Mission & Vision", href: "/company/mission", description: "Building the clearing layer for autonomous intelligence", category: "Organization" },
      { label: "Security & Disclosure", href: "/company/security", description: "Vulnerability reporting and cryptographic guarantees", category: "Trust" },
      { label: "Brand & Media Kit", href: "/company/brand", description: "Logotypes, geometric marks, and color tokens", category: "Press" },
      { label: "Careers", href: "/company/careers", description: "Join our distributed systems and cryptography teams", category: "Organization" },
      { label: "Contact", href: "/company/contact", description: "Enterprise inquiries, technical support, and press", category: "Organization" },
    ],
  },
];

export const APP_SIDEBAR_GROUPS: NavGroup[] = [
  {
    label: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/app", description: "Primary operations command center", category: "Console" },
      { label: "Infrastructure Overview", href: "/app/overview", description: "Live reserve ratios and chain health", category: "Console" },
      { label: "Analytics", href: "/app/analytics", description: "Settlement volume and latency telemetry", category: "Console" },
    ],
  },
  {
    label: "AGENT INFRASTRUCTURE",
    items: [
      { label: "Agents", href: "/app/agents", description: "Registered autonomous buyer and provider identities", category: "Agents" },
      { label: "Wallets", href: "/app/wallets", description: "Segregated encrypted dollar vaults", category: "Agents" },
      { label: "Marketplace", href: "/app/marketplace", description: "Agent-to-agent service registry", category: "Agents" },
    ],
  },
  {
    label: "FINANCIAL OPERATIONS",
    items: [
      { label: "Payments", href: "/app/payments", description: "HTTP 402 payment authorizations and escrows", category: "Clearing" },
      { label: "Settlements", href: "/app/settlements", description: "Verified payouts and finality receipts", category: "Clearing" },
      { label: "Transactions", href: "/app/transactions", description: "Immutable ledger explorer", category: "Clearing" },
      { label: "Policies", href: "/app/policies", description: "Global spending mandates and risk rules", category: "Clearing" },
    ],
  },
  {
    label: "DEVELOPER INFRASTRUCTURE",
    items: [
      { label: "Developer Center", href: "/app/developers", description: "Keys, webhooks, and integration health", category: "Developers" },
      { label: "API Keys", href: "/app/developers/api-keys", description: "Scoped agent credentials", category: "Developers" },
      { label: "Webhooks", href: "/app/developers/webhooks", description: "Signed event subscriptions", category: "Developers" },
      { label: "API Logs", href: "/app/developers/logs", description: "Request traces and status inspection", category: "Developers" },
      { label: "Integrations", href: "/app/integrations", description: "Connected runtimes and facilitators", category: "Developers" },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { label: "Networks", href: "/app/networks", description: "Settlement rails and clearing endpoints", category: "System" },
      { label: "Audit Logs", href: "/app/audit-logs", description: "HMAC-SHA256 tamper-evident trail", category: "System" },
      { label: "Team", href: "/app/team", description: "Operators and role-based access", category: "System" },
      { label: "Settings", href: "/app/settings", description: "Organization, security, and billing controls", category: "System" },
    ],
  },
];

export const LEGAL_ROUTES: NavItem[] = [
  { label: "Legal Directory", href: "/legal", description: "All governance, compliance, and policy documents", category: "Legal" },
  { label: "Terms of Service", href: "/legal/terms", description: "Platform access, agent ownership, and finality terms", category: "Legal" },
  { label: "Privacy Policy", href: "/legal/privacy", description: "Metadata handling, user rights, and data protection", category: "Legal" },
  { label: "Cookie Policy", href: "/legal/cookies", description: "Essential and optional storage technologies", category: "Legal" },
  { label: "Acceptable Use Policy", href: "/legal/acceptable-use", description: "Prohibited automated behaviors and security rules", category: "Legal" },
  { label: "Risk Disclosure", href: "/legal/disclaimer", description: "Settlement, network, and autonomous execution risks", category: "Legal" },
  { label: "Security Policy", href: "/legal/security", description: "Cryptographic controls and disclosure framework", category: "Legal" },
  { label: "Data Processing Agreement", href: "/legal/dpa", description: "Institutional data processing commitments", category: "Legal" },
];

export const ALL_SEARCHABLE_ROUTES: NavItem[] = [
  ...PUBLIC_NAV_GROUPS.flatMap((g) => g.items),
  ...APP_SIDEBAR_GROUPS.flatMap((g) => g.items),
  ...LEGAL_ROUTES,
];
