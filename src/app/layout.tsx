import { Analytics } from "@vercel/analytics/next";
import "lenis/dist/lenis.css";
import { ReactLenis } from "lenis/react";
import type { Metadata } from "next";
import { Anton, JetBrains_Mono, Josefin_Sans } from "next/font/google";

import { env } from "@/src/config/env";
import Providers from "@/src/providers/providers";
import "@/src/styles/globals.css";

const josefin = Josefin_Sans({
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "NEVO | %s",
    default: "NEVO | Full Stack Developer",
  },
  description:
    "Full stack developer building modern, scalable web applications and portfolios for the web. This is the personal portfolio of Ahmed (NEVO) Abdelhafiez.",
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
  openGraph: {
    title: "NEVO | Full Stack Developer",
    description:
      "Full stack developer building modern, scalable web applications and portfolios for the web.",
    url: "/",
    siteName: "NEVO",
    images: [
      { url: "/og.png", width: 1200, height: 630, alt: "Ahmed Abdelhafiez, Full Stack Developer" },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NEVO | Full Stack Developer",
    description:
      "Full stack developer building modern, scalable web applications and portfolios for the web.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${josefin.className} ${jetbrainsMono.variable} ${anton.variable} relative bg-black text-white antialiased select-none`}
      >
        <ReactLenis
          root
          options={{
            lerp: 0.12,
            duration: 1.4,
          }}
        >
          <main>
            <Providers>{children}</Providers>
          </main>
        </ReactLenis>
        <Analytics />
      </body>
    </html>
  );
}
