import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const displayFont = localFont({ src: "./fonts/fraunces-latin.woff2", variable: "--font-display", display: "swap", weight: "100 900" });
const bodyFont = localFont({ src: "./fonts/instrument-sans-latin.woff2", variable: "--font-body", display: "swap", weight: "400 700" });

const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL ?? "https://scanfiti.example";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: {
    default: "Scanfiti — A clearer first step toward imaging guidance",
    template: "%s | Scanfiti",
  },
  description: "Understand imaging options to discuss with a clinician, learn about safety considerations and prepare for your next step.",
  openGraph: {
    type: "website",
    siteName: "Scanfiti",
    title: "Scanfiti — A clearer first step toward imaging guidance",
    description: "General educational guidance on imaging options, for a better-informed conversation with a clinician.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Scanfiti — clearer questions about imaging" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Scanfiti — A clearer first step toward imaging guidance",
    description: "General educational guidance on imaging options, for a better-informed conversation with a clinician.",
    images: ["/opengraph-image"],
  },
  applicationName: "Scanfiti",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "64x64", type: "image/png" },
      { url: "/icon.png", sizes: "256x256", type: "image/png" },
    ],
    apple: "/icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F2A2E",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${displayFont.variable} ${bodyFont.variable}`}>
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
