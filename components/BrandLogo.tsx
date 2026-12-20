import Link from "next/link";

interface BrandLogoProps {
  compact?: boolean;
  brandName?: string;
}

export function BrandLogo({ compact = false, brandName = "RENTZO_RAIPUR04" }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-3 shrink-0 focus-visible:outline-gold-bright"
      aria-label={`${brandName} home`}
    >
      <span
        className={`relative overflow-hidden rounded-xl border border-[#d9ad45]/45 bg-[#080808] shadow-[0_0_20px_rgba(217,173,69,0.14)] transition-transform duration-300 group-hover:scale-105 ${
          compact ? "h-10 w-10" : "h-12 w-12"
        }`}
      >
        <img
          src="/images/rentzo-logo.jpg"
          alt="Rentzo Raipur 04 official logo"
          width={48}
          height={48}
          className="h-full w-full object-cover object-center"
        />
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={`font-bold tracking-wider text-gold-gradient ${
            compact ? "text-sm sm:text-base" : "text-base sm:text-lg"
          }`}
          style={{ fontFamily: "var(--font-display)" }}
        >
          {brandName}
        </span>
        <span className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-[#cfcfcf]">
          Self-Drive Car Rental
        </span>
      </span>
    </Link>
  );
}
