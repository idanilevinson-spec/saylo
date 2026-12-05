import type { Metadata } from "next";
import "./kids.css";

// The pages are client components, so the tab title is set here. The
// stylesheet is loaded at this level so it only ships with the kids' world.
export const metadata: Metadata = { title: "מסע התחנות | Saylo" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
