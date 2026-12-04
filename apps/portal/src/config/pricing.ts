export interface PricingTier {
  id: "developer" | "growth" | "enterprise";
  name: string;
  audience: string;
  monthlyPriceLabel: string;
  apiAllowance: string;
  agentLimit: string;
  settlementFeeLabel: string;
  analyticsLevel: string;
  supportLevel: string;
  highlighted?: boolean;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "developer",
    name: "DEVELOPER",
    audience: "For experimentation, sandbox validation, and early agent integrations.",
    monthlyPriceLabel: "[CONFIG: DEVELOPER_MONTHLY_PRICE]",
    apiAllowance: "[CONFIG: DEVELOPER_API_QUOTA]",
    agentLimit: "[CONFIG: DEVELOPER_AGENT_LIMIT]",
    settlementFeeLabel: "[CONFIG: PLATFORM_FEE] + pass-through network fees",
    analyticsLevel: "Standard ledger & receipt telemetry",
    supportLevel: "Documentation & community engineering channels",
    features: [
      "HTTP 402 challenge & verification engine",
      "Scoped HMAC-SHA256 agent credentials",
      "Deterministic per-transaction spend caps",
      "Full REST API & TypeScript/Python SDK access",
    ],
    ctaLabel: "Start building",
    ctaHref: "/signup?plan=developer",
  },
  {
    id: "growth",
    name: "GROWTH",
    audience: "For production multi-agent fleets executing continuous autonomous commerce.",
    monthlyPriceLabel: "[CONFIG: GROWTH_MONTHLY_PRICE]",
    apiAllowance: "[CONFIG: GROWTH_API_QUOTA]",
    agentLimit: "[CONFIG: GROWTH_AGENT_LIMIT]",
    settlementFeeLabel: "[CONFIG: GROWTH_PLATFORM_FEE] + pass-through network fees",
    analyticsLevel: "Real-time settlement intelligence & anomaly alerts",
    supportLevel: "Priority technical engineering SLA",
    highlighted: true,
    features: [
      "Everything in Developer",
      "Multi-rule programmable policy engine",
      "Automated escrow TTL & dispute webhooks",
      "Signed audit log exports & team RBAC",
    ],
    ctaLabel: "Deploy production fleet",
    ctaHref: "/signup?plan=growth",
  },
  {
    id: "enterprise",
    name: "ENTERPRISE",
    audience: "For institutions operating high-throughput autonomous financial infrastructure.",
    monthlyPriceLabel: "Custom",
    apiAllowance: "Dedicated throughput & custom rate envelopes",
    agentLimit: "Unlimited registered agent identities",
    settlementFeeLabel: "Volume-tiered institutional schedule",
    analyticsLevel: "Custom data warehouse streaming & reconciliation",
    supportLevel: "Dedicated solutions architect & custom SLA",
    features: [
      "Everything in Growth",
      "Custom facilitator & settlement network routing",
      "Dedicated key-management & KMS integration",
      "Custom Data Processing Agreement (DPA) & governance",
    ],
    ctaLabel: "Contact institutional sales",
    ctaHref: "/company/contact?topic=enterprise",
  },
];
