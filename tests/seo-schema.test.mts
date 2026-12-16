import assert from "node:assert/strict";
import test from "node:test";
import { publicPageSchema, seoFields } from "../lib/seo-schema.ts";

test("editorial fields normalize titles and validate clean public destinations", () => {
  const input = { title: " Example ", description: "Page description" };
  assert.deepEqual(seoFields.parse(input), {
    title: "Example", description: "Page description", noindex: false,
  });
  for (const canonicalPath of ["//outside.test", "/%2f%2foutside.test", "/%2e%2e/blog", "/a?b", "/a#b", "/%61dmin"]) {
    assert.equal(seoFields.safeParse({ ...input, canonicalPath }).success, false, canonicalPath);
  }
  assert.equal(seoFields.safeParse({ ...input, canonicalPath: "/blog/café" }).success, true);
});

test("protected pages and incomplete article metadata cannot be published", () => {
  const input = { path: "/admin", visibility: "public", seo: { title: "Admin", description: "Admin area" } };
  for (const path of [input.path, "/%bad%"]) {
    assert.equal(publicPageSchema.safeParse({ ...input, path, content: { type: "WebPage" } }).success, false);
  }
  assert.equal(publicPageSchema.safeParse({
    ...input, path: "/blog/article", content: { type: "BlogPosting", author: "Editor" },
  }).success, false);
});
