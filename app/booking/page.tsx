import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForm";
import { getPublicSiteData } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book Your Car",
  description:
    "Submit your self-drive car rental inquiry with Rentzo Raipur 04 and confirm instantly on WhatsApp (8446879246).",
};

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ car?: string }>;
}) {
  const [{ car }, { cars, settings }] = await Promise.all([
    searchParams,
    getPublicSiteData(),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-2xl space-y-3">
        <p
          className="text-xs font-bold uppercase tracking-[0.26em] text-[#d9ad45]"
          style={{ fontFamily: "var(--font-accent)" }}
        >
          Instant WhatsApp Booking
        </p>
        <h1
          className="text-4xl font-extrabold tracking-tight text-gold-gradient sm:text-5xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Book Your Car
        </h1>
        <p className="text-base text-[#cfcfcf]">
          Fill in your trip details below. Once submitted, you will be redirected to WhatsApp (
          <strong className="text-white tabular-nums">{settings.business.displayPhone}</strong>) with
          your complete booking summary ready to send.
        </p>
      </div>

      <BookingForm
        cars={cars}
        packages={settings.packages}
        initialCarSlug={car}
        displayPhone={settings.business.displayPhone}
      />
    </div>
  );
}
