import { AlertTriangle, Gauge, MapPin } from "lucide-react";
import type { PackageLimits } from "@/lib/types";

export function AfterLimitSection({ packages }: { packages: PackageLimits }) {
  return (
    <section
      aria-labelledby="after-limit-heading"
      className="relative overflow-hidden rounded-3xl border border-[#d9ad45]/45 bg-gradient-to-br from-[#17130a] via-[#0e0d0b] to-[#080808] p-6 sm:p-10"
    >
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#d9ad45]/12 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#d9ad45]/45 bg-[#d9ad45]/12 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#f2d27d]">
              <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
              Transparent Odometer Policy
            </p>
            <h2
              id="after-limit-heading"
              className="mt-4 text-3xl font-extrabold tracking-tight text-gold-gradient sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {packages.extraKmHeading}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold text-[#cfcfcf]">
            <span className="rounded-lg border border-white/15 bg-black/50 px-3 py-2">
              12 Hours: <strong className="text-[#f2d27d]">{packages.km12h} KM</strong> Included
            </span>
            <span className="rounded-lg border border-white/15 bg-black/50 px-3 py-2">
              24 Hours: <strong className="text-[#f2d27d]">{packages.km24h} KM</strong> Included
            </span>
          </div>
        </div>

        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#cfcfcf] sm:text-base">
          {packages.extraKmIntro}
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {packages.extraKmCharges.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#d9ad45]/30 bg-[#0b0b0b]/90 p-6 transition-colors hover:border-[#f2d27d]/60"
            >
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#d9ad45]">
                {item.categoryLabel}
              </p>
              <p className="mt-3 flex items-baseline gap-1.5">
                <span
                  className="text-4xl font-extrabold text-white tabular-nums"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  ₹{item.ratePerKm}
                </span>
                <span className="text-sm font-medium text-[#a6a6a6]">per extra KM</span>
              </p>
              <p className="mt-3 text-sm text-[#cfcfcf]">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#d9ad45]/25 bg-black/50 p-4 text-xs leading-relaxed text-[#cfcfcf] sm:text-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#f2d27d]" aria-hidden="true" />
          <p>
            <strong className="text-white">No surprise charges within your limit:</strong> If your
            total trip stays within {packages.km12h} KM (12-hour package) or {packages.km24h} KM
            (24-hour package), extra kilometre charges are <strong className="text-[#f2d27d]">₹0</strong>.
            The rates above apply strictly to kilometres driven beyond the included limit.
          </p>
        </div>

        {packages.pickupDrop?.enabled && (
          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#d9ad45]/45 bg-gradient-to-r from-[#1a150b] via-[#12100c] to-[#0b0b0b] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#d9ad45]/45 bg-[#d9ad45]/14 text-[#f2d27d]">
                <MapPin className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d9ad45]">
                  Doorstep Service
                </p>
                <h3
                  className="mt-0.5 text-xl font-bold text-white"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {packages.pickupDrop.heading}
                </h3>
                <p className="mt-1 text-sm text-[#cfcfcf]">{packages.pickupDrop.note}</p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
              <p className="flex items-baseline gap-1.5">
                <span
                  className="text-3xl font-extrabold text-gold-gradient tabular-nums"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  ₹{packages.pickupDrop.chargeAmount}
                </span>
                <span className="text-sm font-semibold text-[#e5e5e5]">
                  / {packages.pickupDrop.chargePerKmBlock} KM
                </span>
              </p>
              <span className="rounded-full border border-[#d9ad45]/45 bg-[#d9ad45]/12 px-3 py-1 text-xs font-bold text-[#f2d27d]">
                After {packages.pickupDrop.freeKm} KM
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
