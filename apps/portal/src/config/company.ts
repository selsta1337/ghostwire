export interface CompanyConfig {
  brandName: string;
  tagline: string;
  campaignHeadline: string;
  legalEntityName: string;
  registrationNumber: string;
  registeredAddress: string;
  countryOfIncorporation: string;
  jurisdiction: string;
  websiteDomain: string;
  apiBaseUrl: string;
  businessEmail: string;
  legalEmail: string;
  privacyEmail: string;
  securityEmail: string;
  supportEmail: string;
  pressEmail: string;
  copyrightOwner: string;
  termsEffectiveDate: string;
  privacyEffectiveDate: string;
}

export const COMPANY_CONFIG: CompanyConfig = {
  brandName: "GHOSTWIRE",
  tagline: "THE FINANCIAL OPERATING SYSTEM FOR AI AGENTS.",
  campaignHeadline: "THE AGENT ECONOMY DOESN'T WAIT FOR HUMANS.",
  legalEntityName: "Ghostwire Technologies Inc.",
  registrationNumber: "GW-2026-88421",
  registeredAddress: "100 Innovation Way, Suite 402, San Francisco, CA 94105",
  countryOfIncorporation: "United States",
  jurisdiction: "State of Delaware",
  websiteDomain: "https://portal-jet-phi.vercel.app",
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL || "https://ghostwire1.onrender.com",
  businessEmail: "contact@ghostwire.io",
  legalEmail: "legal@ghostwire.io",
  privacyEmail: "privacy@ghostwire.io",
  securityEmail: "security@ghostwire.io",
  supportEmail: "support@ghostwire.io",
  pressEmail: "press@ghostwire.io",
  copyrightOwner: "Ghostwire Technologies Inc.",
  termsEffectiveDate: "January 1, 2026",
  privacyEffectiveDate: "January 1, 2026",
};
