import type { MetadataRoute } from "next";
import { indexingEnabled, siteOrigin } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: indexingEnabled() ? new URL("/sitemap.xml", siteOrigin()).href : undefined,
  };
}
