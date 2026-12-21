import type { Metadata } from "next";
import { CarsExplorer } from "@/components/CarsExplorer";
import { getPublicSiteData } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Cars",
  description:
    "Browse all top-model self-drive rental cars available in Raipur including Hyundai i20, Swift, Baleno, Fronx, Verna, Virtus, Creta, Thar, Seltos, XUV700, Safari Dark, Innova Crysta, Ertiga, Carens, Brezza, Scorpio N, Sonet and Venue.",
};

export default async function CarsPage() {
  const { cars, settings } = await getPublicSiteData();

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-2xl space-y-3">
        <p
          className="text-xs font-bold uppercase tracking-[0.26em] text-[#d9ad45]"
          style={{ fontFamily: "var(--font-accent)" }}
        >
          {settings.business.topModelNote}
        </p>
        <h1
          className="text-4xl font-extrabold tracking-tight text-gold-gradient sm:text-5xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Our Fleet
        </h1>
        <p className="text-base text-[#cfcfcf]">
          Choose from hatchbacks, executive sedans, bold SUVs, and spacious 7-seater MPVs. Every
          package includes {settings.packages.km12h} KM for 12 hours or {settings.packages.km24h} KM
          for 24 hours.
        </p>
      </div>

      <CarsExplorer
        cars={cars}
        packages={settings.packages}
        whatsappNumber={settings.business.whatsappNumber}
      />
    </div>
  );
}
