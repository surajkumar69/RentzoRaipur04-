import type { Metadata } from "next";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getPublicSiteData } from "@/lib/store";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Rentzo Raipur 04 | Luxury Self-Drive Car Rental in Raipur",
    template: "%s | Rentzo Raipur 04",
  },
  description:
    "Explore Raipur with premium self-drive cars from Rentzo Raipur 04 (RENTZO_RAIPUR04). All cars are top model with transparent 12-hour and 24-hour packages.",
  keywords: [
    "self drive car rental Raipur",
    "Rentzo Raipur 04",
    "RENTZO_RAIPUR04",
    "car hire Raipur",
    "SUV rental Raipur",
    "Mahindra Thar rental Raipur",
    "XUV700 rental Raipur",
  ],
  openGraph: {
    title: "Rentzo Raipur 04 | Self-Drive Car Rental",
    description: "Drive Your Dream. We Take Care of the Rest. All Cars Are Top Model.",
    type: "website",
    locale: "en_IN",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { settings } = await getPublicSiteData();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Outfit:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-dvh flex-col bg-[#080808] text-white">
        <a
          href="#main-content"
          className="visually-hidden focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#f2d27d] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#080808]"
        >
          Skip to main content
        </a>
        <SiteHeader
          brandName={settings.business.brandName}
          whatsappNumber={settings.business.whatsappNumber}
        />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter settings={settings} />
        <FloatingWhatsApp
          whatsappNumber={settings.business.whatsappNumber}
          displayPhone={settings.business.displayPhone}
        />
      </body>
    </html>
  );
}
