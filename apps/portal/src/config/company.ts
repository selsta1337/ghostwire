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
  legalEntityName: "[CONFIG: LEGAL_ENTITY_NAME — Confirm prior to production launch]",
  registrationNumber: "[CONFIG: REGISTRATION_NUMBER]",
  registeredAddress: "[CONFIG: REGISTERED_BUSINESS_ADDRESS]",
  countryOfIncorporation: "[CONFIG: COUNTRY_OF_INCORPORATION]",
  jurisdiction: "[CONFIG: GOVERNING_JURISDICTION]",
  websiteDomain: "https://portal-jet-phi.vercel.app",
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL || "https://ghostwire1.onrender.com",
  businessEmail: "business@ghostwire.example",
  legalEmail: "legal@ghostwire.example",
  privacyEmail: "privacy@ghostwire.example",
  securityEmail: "security@ghostwire.example",
  supportEmail: "support@ghostwire.example",
  pressEmail: "press@ghostwire.example",
  copyrightOwner: "[CONFIG: COPYRIGHT_OWNER]",
  termsEffectiveDate: "[CONFIG: TERMS_EFFECTIVE_DATE]",
  privacyEffectiveDate: "[CONFIG: PRIVACY_EFFECTIVE_DATE]",
};
