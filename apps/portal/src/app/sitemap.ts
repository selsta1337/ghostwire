import type { MetadataRoute } from "next";
import { COMPANY_CONFIG } from "@/config/company";
import { PUBLIC_NAV_GROUPS, DOC_ROUTES, LEGAL_ROUTES } from "@/config/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicPaths = [
    "/",
    ...PUBLIC_NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href)),
    ...DOC_ROUTES.map((d) => d.href),
    ...LEGAL_ROUTES.map((l) => l.href),
    "/cookies",
    "/contact",
  ];
  const uniquePaths = Array.from(new Set(publicPaths));
  return uniquePaths.map((path) => ({
    url: `${COMPANY_CONFIG.websiteDomain}${path}`,
    lastModified: new Date("2026-12-04"),
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1.0 : 0.8,
  }));
}
