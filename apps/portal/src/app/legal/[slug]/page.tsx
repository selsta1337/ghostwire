"use client";
import { useParams } from "next/navigation";
import { LegalContent } from "@/components/legal/LegalContent";
export default function LegalSlugPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  return <LegalContent activeHref={`/legal/${slug}`} />;
}
