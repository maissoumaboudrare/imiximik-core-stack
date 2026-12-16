import { publicPageSchema } from "./seo-schema";

export const homePage = publicPageSchema.parse({
  path: "/",
  visibility: "public",
  seo: {
    title: "IMIXIMIK Core Stack",
    description: "A reusable foundation for IMIXIMIK products.",
    social: {
      image: { path: "/social-card.png", alt: "IMIXIMIK Core Stack", width: 1200, height: 630 },
    },
  },
  content: { type: "WebSite" },
});

// Build this collection from published records when connecting a CMS.
export const publicPages = [homePage];
