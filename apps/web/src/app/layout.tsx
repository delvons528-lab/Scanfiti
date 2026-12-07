import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const displayFont = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const bodyFont = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });

const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL ?? "https://scanfiti.example";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: {
    default: "Scanfiti — A clearer first step toward imaging guidance",
    template: "%s | Scanfiti",
  },
  description: "Understand imaging options to discuss with a clinician, learn about safety considerations and prepare for your next step.",
  alternates: { canonical: "/" },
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
  themeColor: "#153e3a",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${displayFont.variable} ${bodyFont.variable}`}>
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
