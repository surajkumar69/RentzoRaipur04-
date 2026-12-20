"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { Menu, ShieldCheck, X } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/format";
import { BrandLogo } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/cars", label: "Our Cars" },
  { href: "/pricing", label: "Pricing" },
  { href: "/documents", label: "Documents" },
  { href: "/booking", label: "Booking" },
  { href: "/terms", label: "Terms" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({
  brandName,
  whatsappNumber,
}: {
  brandName: string;
  whatsappNumber: string;
}) {
  const pathname = usePathname();
  const drawerRef = useRef<HTMLDialogElement>(null);

  const waHref = buildWhatsAppUrl(
    whatsappNumber,
    "Hello Rentzo Raipur 04, I would like to book a self-drive car."
  );

  const openDrawer = () => {
    drawerRef.current?.showModal();
  };

  const closeDrawer = () => {
    drawerRef.current?.close();
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#d9ad45]/20 bg-[#080808]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <BrandLogo compact brandName={brandName} />

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#d9ad45]/15 text-[#f2d27d]"
                      : "text-[#cfcfcf] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <Link
              href="/admin"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-semibold text-[#cfcfcf] transition-colors hover:border-[#d9ad45]/50 hover:text-[#f2d27d]"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Admin
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp min-h-[40px] px-4 py-2 text-sm"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
          </div>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open navigation menu"
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#d9ad45]/35 bg-[#141414] text-[#f2d27d] lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <dialog
        id="mobile-nav-drawer"
        ref={drawerRef}
        aria-labelledby="mobile-nav-title"
        className="nav-drawer"
        onClick={(e) => {
          if (e.target === drawerRef.current) closeDrawer();
        }}
      >
        <div className="flex h-full flex-col bg-[#0d0d0d] p-5">
          <div className="flex items-center justify-between border-b border-[#d9ad45]/20 pb-4">
            <h1
              id="mobile-nav-title"
              className="text-base font-bold tracking-wider text-gold-gradient"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {brandName}
            </h1>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="mt-5 flex flex-1 flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeDrawer}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                    active
                      ? "border border-[#d9ad45]/40 bg-[#d9ad45]/12 text-[#f2d27d]"
                      : "text-[#e5e5e5] hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              onClick={closeDrawer}
              className="mt-2 inline-flex items-center gap-2 rounded-xl border border-white/12 px-4 py-3 text-sm font-semibold text-[#cfcfcf] hover:border-[#d9ad45]/40 hover:text-[#f2d27d]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Admin Dashboard
            </Link>
          </nav>

          <div className="border-t border-[#d9ad45]/20 pt-4">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp w-full"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Book on WhatsApp
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
