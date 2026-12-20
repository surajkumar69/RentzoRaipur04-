import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ShieldCheck } from "lucide-react";
import { AfterLimitSection } from "@/components/AfterLimitSection";
import { PricingTable } from "@/components/PricingTable";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/format";
import { getPublicSiteData } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing & Packages",
  description:
    "View transparent 12-hour and 24-hour self-drive car rental prices and after-limit extra kilometre charges for Rentzo Raipur 04.",
};

export default async function PricingPage() {
  const { cars, settings } = await getPublicSiteData();
  const { business, packages } = settings;

  const waHref = buildWhatsAppUrl(
    business.whatsappNumber,
    `Hello ${business.businessName}, please share latest pricing & availability details.`
  );

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <p
            className="text-xs font-bold uppercase tracking-[0.26em] text-[#d9ad45]"
            style={{ fontFamily: "var(--font-accent)" }}
          >
            Transparent Rates
          </p>
          <h1
            className="text-4xl font-extrabold tracking-tight text-gold-gradient sm:text-5xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Rental Pricing
          </h1>
          <p className="text-base text-[#cfcfcf]">
            Clear 12-hour and 24-hour rental packages across our entire top-model fleet.
          </p>
        </div>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-whatsapp shrink-0"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Confirm on WhatsApp
        </a>
      </div>

      {/* PACKAGE CARDS */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="luxury-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#d9ad45]/40 bg-[#d9ad45]/12 text-[#f2d27d]">
              <Clock className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d9ad45]">
                Package 01
              </p>
              <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
                12-Hour Rental Plan
              </h2>
            </div>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-gold-gradient tabular-nums">
            {packages.km12h} KM <span className="text-base font-medium text-[#cfcfcf]">included</span>
          </p>
          <p className="mt-2 text-sm text-[#a6a6a6]">
            Ideal for city errands, business meetings, airport pickups, and day outings around Raipur.
          </p>
        </div>

        <div className="luxury-card border-[#d9ad45]/50 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#d9ad45]/55 bg-gradient-to-br from-[#f3d685]/25 to-[#d9ad45]/10 text-[#f2d27d]">
              <Clock className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f2d27d]">
                Package 02 · Best Value
              </p>
              <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
                24-Hour Rental Plan
              </h2>
            </div>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-gold-gradient tabular-nums">
            {packages.km24h} KM <span className="text-base font-medium text-[#cfcfcf]">included</span>
          </p>
          <p className="mt-2 text-sm text-[#a6a6a6]">
            Designed for full-day freedom, highway drives, family trips, and weekend getaways.
          </p>
        </div>
      </div>

      {/* RESPONSIVE PRICING TABLE */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
            Complete Fleet Tariff
          </h2>
          <p className="text-xs text-[#a6a6a6]">
            Prices marked &ldquo;Confirm price&rdquo; are verified directly via WhatsApp prior to booking.
          </p>
        </div>
        <PricingTable
          cars={cars}
          packages={packages}
          whatsappNumber={business.whatsappNumber}
        />
      </section>

      {/* AFTER LIMIT CHARGES */}
      <AfterLimitSection packages={packages} />

      {/* REFUNDABLE DEPOSIT CALLOUT */}
      <section className="luxury-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#d9ad45]/40 bg-[#d9ad45]/12 text-[#f2d27d]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
              Refundable Security Deposit
            </h2>
            <p className="mt-1 text-sm text-[#cfcfcf]">
              {business.securityDepositAmount ? (
                <>
                  Current deposit: <strong className="text-[#f2d27d]">{business.securityDepositAmount}</strong>.{" "}
                </>
              ) : (
                <>
                  Amount: <strong className="text-[#f2d27d]">Confirmed at the time of booking</strong>.{" "}
                </>
              )}
              {business.securityDepositNote}
            </p>
          </div>
        </div>
        <Link href="/booking" className="btn-gold shrink-0">
          Book Your Car
        </Link>
      </section>
    </div>
  );
}
