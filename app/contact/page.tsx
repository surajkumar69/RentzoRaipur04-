import type { Metadata } from "next";
import Link from "next/link";
import { AtSign, Clock, ExternalLink, Mail, MapPin } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/format";
import { getPublicSiteData } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Connect with Rentzo Raipur 04 on WhatsApp (8446879246) for self-drive car bookings, availability, and location details in Raipur.",
};

export default async function ContactPage() {
  const { settings } = await getPublicSiteData();
  const { business } = settings;

  const waHref = buildWhatsAppUrl(
    business.whatsappNumber,
    `Hello ${business.businessName}, I would like to inquire about self-drive car availability in Raipur.`
  );

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-2xl space-y-3">
        <p
          className="text-xs font-bold uppercase tracking-[0.26em] text-[#d9ad45]"
          style={{ fontFamily: "var(--font-accent)" }}
        >
          {business.brandName}
        </p>
        <h1
          className="text-4xl font-extrabold tracking-tight text-gold-gradient sm:text-5xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Contact Us
        </h1>
        <p className="text-base text-[#cfcfcf]">
          Reach out on WhatsApp for instant car availability, 12-hour or 24-hour packages, and
          pickup coordination across Raipur.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="luxury-card flex flex-col justify-between space-y-6 p-6 sm:p-8">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d9ad45]">
                Official Business
              </p>
              <h2
                className="mt-1 text-3xl font-bold text-white"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {business.businessName}
              </h2>
              <p className="mt-1 text-sm text-[#cfcfcf]">{business.tagline}</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3.5 rounded-xl border border-[#d9ad45]/25 bg-[#0c0c0c] p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#25d366]/15 text-[#25d366]">
                  <WhatsAppIcon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#a6a6a6]">
                    Phone / WhatsApp
                  </p>
                  <p className="text-xl font-bold text-white tabular-nums">
                    {business.displayPhone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#0c0c0c] p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#d9ad45]/12 text-[#f2d27d]">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#a6a6a6]">
                    Availability
                  </p>
                  <p className="text-sm font-medium text-white">{business.workingHours}</p>
                </div>
              </div>

              {business.instagramHandle && (
                <div className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#0c0c0c] p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#d9ad45]/12 text-[#f2d27d]">
                    <AtSign className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#a6a6a6]">
                      Social Handle
                    </p>
                    <p className="text-sm font-medium text-white">{business.instagramHandle}</p>
                  </div>
                </div>
              )}

              {business.email && (
                <div className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#0c0c0c] p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#d9ad45]/12 text-[#f2d27d]">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#a6a6a6]">
                      Email
                    </p>
                    <p className="text-sm font-medium text-white">{business.email}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp flex-1"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Book on WhatsApp
            </a>
            <Link href="/booking" className="btn-outline-gold flex-1">
              Booking Form
            </Link>
          </div>
        </section>

        <section className="luxury-card flex flex-col justify-between space-y-6 p-6 sm:p-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#d9ad45]/40 bg-[#d9ad45]/12 text-[#f2d27d]">
                <MapPin className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d9ad45]">
                  Business Location
                </p>
                <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
                  {business.city}
                </h2>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#cfcfcf]">{business.address}</p>

            {settings.packages.pickupDrop?.enabled && (
              <div className="rounded-xl border border-[#d9ad45]/35 bg-[#15120b] px-4 py-3 text-sm text-[#cfcfcf]">
                <strong className="text-[#f2d27d]">
                  {settings.packages.pickupDrop.heading}:
                </strong>{" "}
                ₹{settings.packages.pickupDrop.chargeAmount} per{" "}
                {settings.packages.pickupDrop.chargePerKmBlock} KM after{" "}
                {settings.packages.pickupDrop.freeKm} KM.
              </div>
            )}

            <div className="relative flex min-h-[240px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#d9ad45]/30 bg-gradient-to-br from-[#16130c] via-[#0d0d0d] to-[#080808] p-8 text-center">
              <div
                className="pointer-events-none absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(217,173,69,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(217,173,69,0.22) 1px, transparent 1px)",
                  backgroundSize: "36px 36px",
                }}
                aria-hidden="true"
              />
              <div className="relative space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#f2d27d]/60 bg-[#d9ad45]/18 text-[#f2d27d]">
                  <MapPin className="h-7 w-7" aria-hidden="true" />
                </div>
                <p className="text-lg font-bold text-white">{business.businessName}</p>
                <p className="text-xs text-[#cfcfcf]">{business.city}</p>
                {business.googleMapsUrl && (
                  <a
                    href={business.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold mt-2"
                  >
                    Open in Google Maps
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <p className="text-xs text-[#a6a6a6]">
            The Google Maps link can be updated directly anytime from the Admin Panel.
          </p>
        </section>
      </div>
    </div>
  );
}
