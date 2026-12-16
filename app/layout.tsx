import type { ReactNode } from "react";
import "./style.css";

export const metadata = {
  title: "IMIXIMIK Core Stack",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><a className="skip" href="#main">Skip to content</a>{children}</body></html>;
}
