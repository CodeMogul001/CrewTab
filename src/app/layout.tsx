import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "CrewTab. One job. One budget. A virtual card per crew member.",
  description:
    "CrewTab turns one client job budget into capped virtual cards for your crew. The studio sees the job total. Each worker sees only their own card.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
