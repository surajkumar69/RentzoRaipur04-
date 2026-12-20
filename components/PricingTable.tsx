import Link from "next/link";
import { buildQuickCarInquiryMessage, buildWhatsAppUrl, formatINR, isPriceConfirmed } from "@/lib/format";
import type { Car, PackageLimits } from "@/lib/types";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function PricingTable({
  cars,
  packages,
  whatsappNumber,
}: {
  cars: Car[];
  packages: PackageLimits;
  whatsappNumber: string;
}) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="pricing-table-caption"
      className="pricing-table-wrapper"
    >
      <table className="pricing-table">
        <caption id="pricing-table-caption" className="visually-hidden">
          Rentzo Raipur 04 self-drive car rental pricing for 12-hour ({packages.km12h} KM) and 24-hour ({packages.km24h} KM) packages
        </caption>
        <thead>
          <tr>
            <th scope="col">Car Model</th>
            <th scope="col">Category</th>
            <th scope="col">12 Hours ({packages.km12h} KM)</th>
            <th scope="col">24 Hours ({packages.km24h} KM)</th>
            <th scope="col">Action</th>
          </tr>
        </thead>
        <tbody>
          {cars.map((car) => {
            const has12h = isPriceConfirmed(car, "12 Hours");
            const has24h = isPriceConfirmed(car, "24 Hours");
            const waHref = buildWhatsAppUrl(
              whatsappNumber,
              buildQuickCarInquiryMessage(car, packages.km12h, packages.km24h)
            );

            return (
              <tr key={car.id}>
                <th scope="row">
                  <div className="flex items-center gap-3">
                    <img
                      src={car.image}
                      alt=""
                      width={56}
                      height={36}
                      loading="lazy"
                      className="hidden h-9 w-14 rounded-md border border-[#d9ad45]/25 object-cover sm:block"
                    />
                    <div>
                      <span className="block font-semibold text-white">{car.name}</span>
                      <span className="block text-xs font-normal text-[#a6a6a6]">
                        {car.seats} Seater · {car.fuel}
                      </span>
                    </div>
                  </div>
                </th>
                <td data-label="Category">
                  <span className="rounded-full border border-[#d9ad45]/30 bg-[#d9ad45]/10 px-2.5 py-0.5 text-xs font-semibold text-[#f2d27d]">
                    {car.category}
                  </span>
                </td>
                <td data-label={`12 Hrs (${packages.km12h} KM)`} className="tabular-nums font-bold text-[#f2d27d]">
                  {has12h ? (
                    formatINR(car.price12h)
                  ) : (
                    <span className="text-xs font-semibold text-[#cfcfcf]">Confirm price</span>
                  )}
                </td>
                <td data-label={`24 Hrs (${packages.km24h} KM)`} className="tabular-nums font-bold text-white">
                  {has24h ? (
                    formatINR(car.price24h)
                  ) : (
                    <span className="text-xs font-semibold text-[#cfcfcf]">Confirm price</span>
                  )}
                </td>
                <td data-label="Booking">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/booking?car=${encodeURIComponent(car.slug)}`}
                      className="btn-gold min-h-[38px] px-3.5 py-1.5 text-xs"
                    >
                      Book
                    </Link>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Inquire about ${car.name} on WhatsApp`}
                      className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-[#25d366]/40 bg-[#25d366]/12 text-[#25d366] transition-colors hover:bg-[#25d366]/22"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                    </a>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
