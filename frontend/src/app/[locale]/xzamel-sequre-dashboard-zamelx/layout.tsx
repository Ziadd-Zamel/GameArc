import type { Metadata } from "next";
import type { ReactNode } from "react";

/** The dashboard is hidden: never indexed, never followed */
export const metadata: Metadata = {
  title: { default: "GameArc", template: "%s · GameArc" },
  robots: { index: false, follow: false, nocache: true },
};

export default function HiddenDashboardLayout({ children }: { children: ReactNode }) {
  return children;
}
