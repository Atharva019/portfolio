import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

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
      <body>{children}</body>
    </html>
  );
}
