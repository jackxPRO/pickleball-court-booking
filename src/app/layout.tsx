import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { getWebsiteSettings } from "@/lib/data";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getWebsiteSettings();
  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
    ),
    title: {
      default: s.website_title,
      template: `%s | ${s.business_name}`,
    },
    description:
      s.business_description ??
      "Book premium pickleball courts at 5 Point Pickleball Kiblawan.",
    keywords: [
      "pickleball",
      "Kiblawan",
      "court booking",
      "Davao del Sur",
      "5 Point Pickleball",
    ],
    icons: s.favicon_url ? { icon: s.favicon_url } : undefined,
    openGraph: {
      title: s.business_name,
      description: s.business_description ?? undefined,
      type: "website",
      locale: "en_PH",
      images: s.hero_banner_url ? [{ url: s.hero_banner_url }] : undefined,
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#0B3D2E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="font-sans">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
