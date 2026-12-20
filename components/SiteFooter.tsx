import Link from "next/link";
import { MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/format";
import type { SiteSettings } from "@/lib/types";
import { BrandLogo } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const { business, packages } = settings;
  const waHref = buildWhatsAppUrl(
    business.whatsappNumber,
    `Hello ${business.businessName}, I would like to inquire about self-drive car rental.`
  );

  return (
    <footer className="mt-20 border-t border-[#d9ad45]/25 bg-[#0a0a0a]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo brandName={business.brandName} />
            <p className="text-sm leading-relaxed text-[#cfcfcf]">{business.tagline}</p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d9ad45]/35 bg-[#d9ad45]/10 px-3 py-1.5 text-xs font-semibold text-[#f2d27d]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {business.topModelNote}
            </div>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-[#f2d27d]">
              Explore Pages
            </h2>
            <ul className="space-y-2.5 text-sm text-[#cfcfcf]">
              {[
                { href: "/", label: "Home" },
                { href: "/cars", label: "Our Cars" },
                { href: "/pricing", label: "Pricing & Extra KM" },
                { href: "/documents", label: "Documents Required" },
                { href: "/booking", label: "Book Your Car" },
                { href: "/terms", label: "Rental Terms & Conditions" },
                { href: "/contact", label: "Contact Us" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-[#f2d27d]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-[#f2d27d]">
              Rental Packages
            </h2>
            <ul className="space-y-3 text-sm text-[#cfcfcf]">
              <li className="rounded-lg border border-white/10 bg-[#121212] p-3">
                <p className="font-semibold text-white">12-Hour Package</p>
                <p className="text-xs text-[#a6a6a6]">Includes {packages.km12h} KM limit</p>
              </li>
              <li className="rounded-lg border border-white/10 bg-[#121212] p-3">
                <p className="font-semibold text-white">24-Hour Package</p>
                <p className="text-xs text-[#a6a6a6]">Includes {packages.km24h} KM limit</p>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#a6a6a6] hover:text-[#f2d27d]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#f2d27d]">
              WhatsApp Booking
            </h2>
            <p className="text-sm text-[#cfcfcf]">
              {business.businessName} · WhatsApp:{" "}
              <span className="font-semibold text-white tabular-nums">{business.displayPhone}</span>
            </p>
            <p className="flex items-start gap-2 text-xs text-[#a6a6a6]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d9ad45]" aria-hidden="true" />
              <span>{business.city}</span>
            </p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp w-full"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Book via WhatsApp
            </a>
          </div>
        </div>

        <div className="gold-divider my-10" />

        <div className="flex flex-col items-center justify-between gap-3 text-center text-xs text-[#a6a6a6] sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} {business.businessName} ({business.brandName}). All rights reserved.
          </p>
          <p>Self-Drive Car Rental · {business.city}</p>
        </div>
      </div>
    </footer>
  );
}
