import { buildWhatsAppUrl } from "@/lib/format";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function FloatingWhatsApp({
  whatsappNumber,
  displayPhone,
}: {
  whatsappNumber: string;
  displayPhone: string;
}) {
  const href = buildWhatsAppUrl(
    whatsappNumber,
    "Hello Rentzo Raipur 04, I would like to book a self-drive car. Please share availability."
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Book on WhatsApp at ${displayPhone}`}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-[#25d366]/60 bg-gradient-to-br from-[#25d366] to-[#1aa34c] px-4 py-3 text-sm font-bold text-[#04170b] shadow-[0_12px_34px_rgba(0,0,0,0.65),0_0_24px_rgba(37,211,102,0.3)] transition-transform duration-200 hover:scale-105"
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Booking</span>
    </a>
  );
}
