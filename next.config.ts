import type { NextConfig } from "next";
import { privateRoutePrefixes } from "./lib/route-policy";

const config: NextConfig = {
  poweredByHeader: false,
  output: "standalone",
  // Keep metadata in the initial document head for crawlers and link previews.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [{ source: "/welcome", destination: "/", permanent: true }];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'none'; object-src 'none'" },
      ],
    }, ...privateRoutePrefixes.map((section) => ({
      source: `/${section}/:path*`,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }))];
  },
};
export default config;
