import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { DocumentsSection } from "@/components/DocumentsSection";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/format";
import { getPublicSiteData } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Documents Required",
  description:
    "Check mandatory original documents required for self-drive car rental pickup at Rentzo Raipur 04: Original Driving Licence, Aadhaar Card, and Two-Wheeler Deposit with Original RC.",
};

export default async function DocumentsPage() {
  const { settings } = await getPublicSiteData();
  const { business, documents } = settings;

  const waHref = buildWhatsAppUrl(
    business.whatsappNumber,
    `Hello ${business.businessName}, I have a question regarding the documents required for booking.`
  );

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="pt-2">
        <DocumentsSection documents={documents} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="luxury-card space-y-4 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-[#f2d27d]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
              Refundable Security Deposit
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#cfcfcf]">
            {business.securityDepositNote}
          </p>
          <div className="rounded-xl border border-[#d9ad45]/35 bg-[#0c0c0c] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a6a6a6]">
              Applicable Deposit Amount
            </p>
            <p className="mt-1 text-lg font-bold text-[#f2d27d]">
              {business.securityDepositAmount || "Mutually agreed & confirmed on booking"}
            </p>
          </div>
        </section>

        <section className="luxury-card space-y-4 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-6 w-6 text-[#f2d27d]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
              Eligibility Reminder
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-[#cfcfcf]">
            <li>• Primary driver must be at least 18 years old with a valid driving licence.</li>
            <li>• All documents must be originals presented in person during agreement signing.</li>
            <li>• All rental payments must be completed in advance before handover.</li>
          </ul>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/terms" className="btn-outline-gold">
              Read Full Terms
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Ask on WhatsApp
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
