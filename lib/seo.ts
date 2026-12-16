import type { Metadata } from "next";
import type { PublicPage } from "./seo-schema";

export function siteOrigin() {
  const configured = process.env.SEO_ORIGIN;
  if (!configured) {
    if (process.env.SEO_INDEXING === "true") throw new Error("SEO_ORIGIN is required for public indexing");
    return undefined;
  }
  const url = new URL(configured);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password ||
      url.pathname !== "/" || url.search || url.hash ||
      (process.env.SEO_INDEXING === "true" && url.protocol !== "https:")) {
    throw new Error("SEO_ORIGIN must be an origin and use HTTPS for public indexing");
  }
  return url.origin;
}

export function indexingEnabled() {
  return process.env.SEO_INDEXING === "true" && Boolean(siteOrigin());
}

export function canIndex(page: PublicPage) {
  return indexingEnabled() && page.visibility === "public" && !page.seo.noindex;
}

export function canonicalUrl(page: PublicPage) {
  const origin = siteOrigin();
  return origin && new URL(page.seo.canonicalPath ?? page.path, origin).href;
}

export function metadataFor(page: PublicPage): Metadata {
  if (page.visibility !== "public") return { robots: { index: false, follow: false } };
  const url = canonicalUrl(page);
  const { title, description, social } = page.seo;
  const image = social?.image;
  const origin = siteOrigin();
  const index = canIndex(page);
  return {
    title, description,
    robots: { index, follow: index },
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      type: page.content.type === "BlogPosting" ? "article" : "website",
      title: social?.title ?? title,
      description: social?.description ?? description,
      url,
      images: image && origin ? [{ ...image, url: new URL(image.path, origin).href }] : undefined,
    },
  };
}

export function structuredData(page: PublicPage) {
  const url = canonicalUrl(page);
  if (!url || !canIndex(page)) return undefined;
  const { content, seo: { title, description, social }, updatedAt } = page;
  const common = { "@context": "https://schema.org", "@type": content.type, url, name: title, description };
  switch (content.type) {
    case "ProfilePage":
      return { ...common, mainEntity: { "@type": "Person", name: content.person } };
    case "BlogPosting":
      return {
        ...common, headline: title, datePublished: content.publishedAt, dateModified: updatedAt,
        author: { "@type": "Person", name: content.author },
        image: social?.image && new URL(social.image.path, url).href,
      };
    case "SoftwareApplication":
      return { ...common, applicationCategory: content.applicationCategory };
    default:
      return common;
  }
}
