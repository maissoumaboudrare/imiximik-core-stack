import { ImageResponse } from "next/og";
import { createElement } from "react";
import { homePage } from "@/lib/site-content";

export function GET() {
  return new ImageResponse(createElement("div", {
    style: {
      width: "100%", height: "100%", display: "flex", alignItems: "center",
      justifyContent: "center", background: "#142e25", color: "#fff",
      fontFamily: "sans-serif", fontSize: 74,
    },
  }, homePage.seo.title), { width: 1200, height: 630 });
}
