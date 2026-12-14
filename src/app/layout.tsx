import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/data/site";
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Kavreo | Digital Marketing & Creative Agency", template: "%s | Kavreo" },
  description: site.description,
  openGraph: { title: "Kavreo | Your Vision. Our Strategy. Your Growth.", description: site.description, url: site.url, siteName: "Kavreo", type: "website", images: [{ url: "/images/brand/og-image.png", width: 1200, height: 630, alt: "Kavreo: Your Vision. Our Strategy. Your Growth." }] },
  twitter: { card: "summary_large_image", title: "Kavreo | Digital Marketing & Creative Agency", description: site.description, images: ["/images/brand/og-image.png"] },
  icons: { icon: "/images/brand/icon.svg" },
};
export const viewport: Viewport = { themeColor: "#111827" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
