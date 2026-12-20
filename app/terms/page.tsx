import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/format";
import { getPublicSiteData } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rental Terms & Conditions",
  description:
    "Official self-drive rental terms & conditions for Rentzo Raipur 04 covering eligibility, damage & repairs, safety & security, customer responsibility, and refundable security deposit.",
};

export default async function TermsPage() {
  const { settings } = await getPublicSiteData();
  const { business, terms } = settings;

  const waHref = buildWhatsAppUrl(
    business.whatsappNumber,
    `Hello ${business.businessName}, I have read the Terms & Conditions and would like to book a car.`
  );

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="space-y-3">
        <p
          className="text-xs font-bold uppercase tracking-[0.26em] text-[#d9ad45]"
          style={{ fontFamily: "var(--font-accent)" }}
        >
          Official Policy Document
        </p>
        <h1
          className="text-4xl font-extrabold tracking-tight text-gold-gradient sm:text-5xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Rental Terms &amp; Conditions
        </h1>
        <p className="text-base text-[#cfcfcf]">
          Please review these policies carefully before confirming your self-drive booking with{" "}
          <strong className="text-white">{business.businessName}</strong>.
        </p>
      </div>

      <div className="space-y-6">
        {terms.map((section) => {
          const isDeposit = section.id === "terms-deposit" || section.code === "E";
          return (
            <section
              key={section.id}
              aria-labelledby={`terms-heading-${section.code}`}
              className="luxury-card p-6 sm:p-8"
            >
              <div className="flex items-center gap-4 border-b border-[#d9ad45]/20 pb-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#d9ad45]/55 bg-gradient-to-br from-[#f3d685]/22 to-[#0b0b0b] text-lg font-extrabold text-[#f2d27d]">
                  {section.code}
                </span>
                <h2
                  id={`terms-heading-${section.code}`}
                  className="text-2xl font-bold text-white"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {section.code}. {section.title}
                </h2>
              </div>

              <ol className="mt-5 space-y-3 text-sm leading-relaxed text-[#d9d9d9] sm:text-base">
                {section.rules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#d9ad45]/30 bg-[#d9ad45]/10 text-xs font-bold text-[#f2d27d] tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>

              {isDeposit && (
                <div className="mt-6 flex flex-col gap-2 rounded-xl border border-[#d9ad45]/45 bg-[#15120b] p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-6 w-6 shrink-0 text-[#f2d27d]" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d9ad45]">
                        Refundable Security Deposit Amount
                      </p>
                      <p className="text-lg font-bold text-white">
                        {business.securityDepositAmount || "Mutually agreed & confirmed upon booking"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {section.highlightNote && (
                <p className="mt-4 text-xs text-[#a6a6a6]">{section.highlightNote}</p>
              )}
            </section>
          );
        })}
      </div>

      <div className="luxury-card flex flex-col items-center justify-between gap-4 p-6 text-center sm:flex-row sm:text-left sm:p-8">
        <div>
          <h2 className="text-xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
            Questions about our rental policies?
          </h2>
          <p className="mt-1 text-sm text-[#cfcfcf]">
            Message us on WhatsApp ({business.displayPhone}) before confirming your ride.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/booking" className="btn-gold">
            Book Now
          </Link>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp"
          >
            <WhatsAppIcon className="h-4 w-4" />
            WhatsApp Us
          </a>
        </div>
      </div>
    </div>
  );
}
