import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

import Nav from "@/components/Nav";
import Reveal from "@/components/Reveal";
import SmoothScroll from "@/components/SmoothScroll";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const url = "https://atharva.dev";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: "Atharva — AI/ML & Android Engineer",
  description:
    "Engineer working at the intersection of machine learning and mobile — from GenAI systems to Android apps that ship.",
  openGraph: {
    title: "Atharva — AI/ML & Android Engineer",
    description:
      "Engineer working at the intersection of machine learning and mobile — from GenAI systems to Android apps that ship.",
    url,
    siteName: "Atharva",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* Satoshi — Fontshare (free). Inter comes from next/font above. */}
        <link
          href="https://api.fontshare.com/v2/css?f[]=satoshi@700,800,900,500&display=swap"
          rel="stylesheet"
        />
      </head>
      {/* Shell lives here, not in page.tsx, so /work/[slug] gets the same nav,
          scroll owner and footer — and Lenis survives client-side navigation. */}
      <body>
        <SmoothScroll>
          <Reveal />
          <Nav />
          {children}
          <footer className="site-foot wrap">
            <span>© {new Date().getFullYear()} Atharva</span>
            <span>AI/ML · GenAI · Android</span>
          </footer>
        </SmoothScroll>
      </body>
    </html>
  );
}
