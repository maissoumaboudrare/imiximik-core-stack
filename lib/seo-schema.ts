import { z } from "zod";
import { isPrivatePath } from "./route-policy.ts";

export const publicPath = z.string().max(2048).refine((value) => {
  if (!value.startsWith("/") || /[?#\\\s\u0000-\u001f]/u.test(value)) return false;
  if (value === "/") return true;
  try {
    return value.slice(1).split("/").every((segment) => {
      const decoded = decodeURIComponent(segment);
      return decoded && decoded !== "." && decoded !== ".." && !/[/\\\u0000-\u001f]/u.test(decoded);
    });
  } catch {
    return false;
  }
}, "Use a clean site-relative path without a query string or fragment");

const indexablePath = publicPath.pipe(z.string().refine(
  (path) => !isPrivatePath(path), "Use a public route",
));

const title = z.string().trim().min(1).max(120);
const description = z.string().trim().min(1).max(320);

export const seoFields = z.object({
  title,
  description,
  canonicalPath: indexablePath.optional(),
  noindex: z.boolean().default(false),
  social: z.object({
    title: title.optional(),
    description: description.optional(),
    image: z.object({
      path: indexablePath,
      alt: z.string().trim().min(1).max(300),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    }).optional(),
  }).optional(),
});

export const publicPageSchema = z.object({
  path: publicPath,
  visibility: z.enum(["public", "private", "draft"]),
  updatedAt: z.iso.datetime({ offset: true }).optional(),
  seo: seoFields,
  content: z.discriminatedUnion("type", [
    z.object({ type: z.enum(["WebSite", "WebPage", "AboutPage"]) }),
    z.object({
      type: z.literal("ProfilePage"),
      person: title,
    }),
    z.object({
      type: z.literal("BlogPosting"),
      author: title,
      publishedAt: z.iso.datetime({ offset: true }),
    }),
    z.object({
      type: z.literal("SoftwareApplication"),
      applicationCategory: title,
    }),
  ]),
}).refine(({ visibility, path }) => visibility !== "public" || !isPrivatePath(path), {
  path: ["path"],
  message: "Private route prefixes cannot be published",
});

export type PublicPage = z.output<typeof publicPageSchema>;
