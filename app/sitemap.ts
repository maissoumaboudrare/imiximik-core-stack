import type { MetadataRoute } from "next";
import { canIndex, canonicalUrl } from "@/lib/seo";
import { publicPages } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.flatMap((page) => {
    if (!canIndex(page) || (page.seo.canonicalPath && page.seo.canonicalPath !== page.path)) return [];
    const url = canonicalUrl(page);
    return url ? [{ url, lastModified: page.updatedAt }] : [];
  });
}
