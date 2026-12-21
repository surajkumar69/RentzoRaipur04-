import Link from "next/link";
import { ArrowRight, CarFront, Clock, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { AfterLimitSection } from "@/components/AfterLimitSection";
import { CarCard } from "@/components/CarCard";
import { DocumentsSection } from "@/components/DocumentsSection";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/format";
import { getPublicSiteData } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { cars, settings } = await getPublicSiteData();
  const { business, packages, documents } = settings;

  const newArrivalCars = cars.filter((c) => c.badge?.toLowerCase().includes("new"));
  const newArrivalIds = new Set(newArrivalCars.map((c) => c.id));
  const featuredCars = cars.filter((c) => c.featured && !newArrivalIds.has(c.id)).slice(0, 6);
  const waHref = buildWhatsAppUrl(
    business.whatsappNumber,
    `Hello ${business.businessName}, I would like to book a self-drive car in Raipur.`
  );

  return (
    <div className="space-y-20 sm:space-y-24">
      {/* CINEMATIC HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#d9ad45]/25 bg-[#080808]">
        <div className="relative min-h-[580px] sm:min-h-[660px] lg:min-h-[720px] flex items-center">
          <img
            src="/images/hero-banner.jpg"
            alt="Luxury black SUV in dramatic golden rim lighting for Rentzo Raipur 04"
            fetchPriority="high"
            width={1600}
            height={900}
            className="absolute inset-0 h-full w-full object-cover object-right md:object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/88 to-[#080808]/25"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/55"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d9ad45]/50 bg-[#080808]/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#f2d27d] backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {business.topModelNote}
              </div>

              <h1
                className="text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <span className="text-gold-gradient">Your Journey,</span>
                <br />
                Your Rules.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#e0e0e0] sm:text-lg">
                Explore Raipur with premium self-drive cars. Choose your favourite vehicle, book
                your ride and enjoy complete driving freedom.
              </p>

              <p
                className="text-xs font-bold uppercase tracking-[0.22em] text-[#d9ad45]"
                style={{ fontFamily: "var(--font-accent)" }}
              >
                {business.tagline}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/cars" className="btn-gold px-6 py-3 text-base">
                  Explore Our Cars
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/booking" className="btn-outline-gold px-6 py-3 text-base">
                  Book Your Car
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp px-5 py-3 text-base"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  WhatsApp Booking
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* KEY HIGHLIGHTS BAR */}
        <div className="relative z-10 border-t border-[#d9ad45]/20 bg-[#0d0c0a]/95">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              {
                icon: CarFront,
                title: "Premium Self-Drive Cars",
                subtitle: "Hatchbacks, Sedans, SUVs & MPVs",
              },
              {
                icon: Wallet,
                title: "Affordable Rental Plans",
                subtitle: "Clear pricing starting ₹1,700 / 12 hrs",
              },
              {
                icon: Clock,
                title: "12-Hour & 24-Hour Packages",
                subtitle: `${packages.km12h} KM & ${packages.km24h} KM included`,
              },
              {
                icon: ShieldCheck,
                title: "Easy Booking Process",
                subtitle: "Quick form with instant WhatsApp confirmation",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl border border-[#d9ad45]/20 bg-[#141310]/80 p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d9ad45]/35 bg-[#d9ad45]/12 text-[#f2d27d]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">{item.title}</h2>
                    <p className="mt-0.5 text-xs text-[#b3b3b3]">{item.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      {newArrivalCars.length > 0 && (
        <section className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className="text-xs font-bold uppercase tracking-[0.26em] text-[#d9ad45]"
                style={{ fontFamily: "var(--font-accent)" }}
              >
                Just Added
              </p>
              <h2
                className="mt-2 text-3xl font-extrabold tracking-tight text-gold-gradient sm:text-4xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                New Arrivals
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#cfcfcf] sm:text-base">
                Fresh additions to our top-model SUV lineup in Raipur — available for 12-hour and
                24-hour self-drive bookings.
              </p>
            </div>
            <Link href="/cars" className="btn-outline-gold shrink-0">
              Browse Full Fleet
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {newArrivalCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                packages={packages}
                whatsappNumber={business.whatsappNumber}
              />
            ))}
          </div>
        </section>
      )}

      {/* FEATURED FLEET */}
      <section className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p
              className="text-xs font-bold uppercase tracking-[0.26em] text-[#d9ad45]"
              style={{ fontFamily: "var(--font-accent)" }}
            >
              Signature Collection
            </p>
            <h2
              className="mt-2 text-3xl font-extrabold tracking-tight text-gold-gradient sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Featured Top-Model Cars
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#cfcfcf] sm:text-base">
              Hand-picked premium vehicles maintained for comfort, presence, and highway confidence
              across Chhattisgarh.
            </p>
          </div>
          <Link href="/cars" className="btn-outline-gold shrink-0">
            View All {cars.length} Cars
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              packages={packages}
              whatsappNumber={business.whatsappNumber}
            />
          ))}
        </div>
      </section>

      {/* AFTER LIMIT CHARGES */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AfterLimitSection packages={packages} />
      </div>

      {/* DOCUMENTS REQUIRED */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <DocumentsSection documents={documents} />
      </div>

      {/* FINAL WHATSAPP CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#d9ad45]/45 bg-gradient-to-r from-[#17130a] via-[#11100d] to-[#0a0a0a] p-8 text-center sm:p-14">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(217,173,69,0.12),transparent_65%)]"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-2xl space-y-5">
            <p
              className="text-xs font-bold uppercase tracking-[0.26em] text-[#f2d27d]"
              style={{ fontFamily: "var(--font-accent)" }}
            >
              {business.brandName}
            </p>
            <h2
              className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Ready to Drive Your <span className="text-gold-gradient">Dream Ride?</span>
            </h2>
            <p className="text-sm text-[#cfcfcf] sm:text-base">
              Pick your preferred 12-hour or 24-hour package and confirm availability instantly on
              WhatsApp ({business.displayPhone}).
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/booking" className="btn-gold px-7 py-3">
                Book Your Car
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp px-7 py-3"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
