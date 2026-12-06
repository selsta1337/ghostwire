import type { MetadataRoute } from "next";
import { COMPANY_CONFIG } from "@/config/company";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/platform/", "/integrations/", "/pricing", "/docs/", "/legal/", "/company/", "/resources/", "/status"],
        disallow: ["/app/", "/invite/"],
      },
    ],
    sitemap: `${COMPANY_CONFIG.websiteDomain}/sitemap.xml`,
  };
}
