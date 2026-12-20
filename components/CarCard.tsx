import Link from "next/link";
import { Fuel, Gauge, Settings2, Users } from "lucide-react";
import {
  buildQuickCarInquiryMessage,
  buildWhatsAppUrl,
  formatINR,
  isPriceConfirmed,
} from "@/lib/format";
import type { Car, PackageLimits } from "@/lib/types";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface CarCardProps {
  car: Car;
  packages: PackageLimits;
  whatsappNumber: string;
}

export function CarCard({ car, packages, whatsappNumber }: CarCardProps) {
  const hasConfirmedPrice = isPriceConfirmed(car);
  const has12h = isPriceConfirmed(car, "12 Hours");
  const has24h = isPriceConfirmed(car, "24 Hours");

  const waHref = buildWhatsAppUrl(
    whatsappNumber,
    buildQuickCarInquiryMessage(car, packages.km12h, packages.km24h)
  );

  return (
    <article className="luxury-card flex h-full flex-col overflow-hidden">
      <div className="car-photo-frame">
        <img
          src={car.image}
          alt={car.imageAlt || `${car.name} self-drive rental`}
          width={640}
          height={400}
          loading="lazy"
          decoding="async"
        />
        <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#d9ad45]/50 bg-[#080808]/82 px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-[#f2d27d] backdrop-blur-sm">
            {car.category}
          </span>
          {car.badge && (
            <span className="rounded-full border border-white/20 bg-[#080808]/82 px-2.5 py-1 text-[0.7rem] font-semibold text-white backdrop-blur-sm">
              {car.badge}
            </span>
          )}
        </div>
        {!car.available && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/65">
            <span className="rounded-full border border-amber-400/60 bg-[#080808] px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
              Currently Booked
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3
          className="text-xl font-bold tracking-tight text-white"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {car.name}
        </h3>

        <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#cfcfcf]">
          <li className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#d9ad45]" aria-hidden="true" />
            {car.seats} Seater
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Fuel className="h-3.5 w-3.5 text-[#d9ad45]" aria-hidden="true" />
            {car.fuel}
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Settings2 className="h-3.5 w-3.5 text-[#d9ad45]" aria-hidden="true" />
            {car.transmission}
          </li>
        </ul>

        <div className="mt-5 rounded-xl border border-[#d9ad45]/22 bg-[#0c0c0c] p-3.5">
          {hasConfirmedPrice ? (
            <div className="grid grid-cols-2 divide-x divide-white/10">
              <div className="pr-3">
                <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-[#a6a6a6]">
                  12 Hours · {packages.km12h} KM
                </p>
                <p className="mt-1 text-xl font-bold text-[#f2d27d] tabular-nums">
                  {has12h ? formatINR(car.price12h) : "Confirm"}
                </p>
              </div>
              <div className="pl-3">
                <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-[#a6a6a6]">
                  24 Hours · {packages.km24h} KM
                </p>
                <p className="mt-1 text-xl font-bold text-white tabular-nums">
                  {has24h ? formatINR(car.price24h) : "Confirm"}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 py-1">
              <div className="flex items-center gap-2 text-xs text-[#cfcfcf]">
                <Gauge className="h-4 w-4 shrink-0 text-[#d9ad45]" aria-hidden="true" />
                <span>Price on request</span>
              </div>
              <span className="rounded-full border border-[#d9ad45]/45 bg-[#d9ad45]/12 px-2.5 py-1 text-xs font-bold text-[#f2d27d]">
                Confirm Price
              </span>
            </div>
          )}
        </div>

        <div className="mt-auto grid grid-cols-1 gap-2.5 pt-5 sm:grid-cols-2">
          <Link
            href={`/booking?car=${encodeURIComponent(car.slug)}`}
            className="btn-gold min-h-[44px] w-full text-sm"
          >
            {hasConfirmedPrice ? "Book Now" : "Request Quote"}
          </Link>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline-gold min-h-[44px] w-full text-sm"
          >
            <WhatsAppIcon className="h-4 w-4 text-[#25d366]" />
            WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
