"use client";
import { useParams } from "next/navigation";
import { DocsContent } from "@/components/documentation/DocsContent";
export default function DocsSlugPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  return <DocsContent activeHref={`/docs/${slug}`} />;
}
