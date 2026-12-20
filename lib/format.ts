import type { BookingEnquiry, Car } from "./types";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount: number | null | undefined): string {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return "Confirm Price";
  }
  return inrFormatter.format(amount);
}

export function isPriceConfirmed(car: Car, duration?: "12 Hours" | "24 Hours"): boolean {
  if (car.priceOnRequest) return false;
  if (duration === "12 Hours") {
    return typeof car.price12h === "number" && car.price12h > 0;
  }
  if (duration === "24 Hours") {
    return typeof car.price24h === "number" && car.price24h > 0;
  }
  return (
    (typeof car.price12h === "number" && car.price12h > 0) ||
    (typeof car.price24h === "number" && car.price24h > 0)
  );
}

export function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits || "918446879246";
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = normalizeWhatsAppDigits(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildQuickCarInquiryMessage(car: Car, km12h: number, km24h: number): string {
  const lines = [
    `Hello Rentzo Raipur 04,`,
    `I would like to inquire about booking the *${car.name}* (${car.category}).`,
  ];
  if (!car.priceOnRequest && car.price12h && car.price24h) {
    lines.push(`12 Hrs (${km12h} KM): ${formatINR(car.price12h)}`);
    lines.push(`24 Hrs (${km24h} KM): ${formatINR(car.price24h)}`);
  } else {
    lines.push(`Please confirm the current rental price and availability.`);
  }
  return lines.join("\n");
}

export function buildBookingWhatsAppMessage(booking: {
  customerName: string;
  mobileNumber: string;
  carName: string;
  pickupDate: string;
  pickupTime: string;
  duration: "12 Hours" | "24 Hours";
  returnDate: string;
  additionalMessage?: string;
  estimatedPriceLabel?: string;
}): string {
  const lines = [
    `Hello Rentzo Raipur 04,`,
    `I would like to book a self-drive car:`,
    ``,
    `*Name:* ${booking.customerName}`,
    `*Mobile:* ${booking.mobileNumber}`,
    `*Car Model:* ${booking.carName}`,
    `*Package:* ${booking.duration}`,
    booking.estimatedPriceLabel ? `*Quoted Rate:* ${booking.estimatedPriceLabel}` : null,
    `*Pickup Date:* ${booking.pickupDate}`,
    `*Pickup Time:* ${booking.pickupTime}`,
    `*Return Date:* ${booking.returnDate}`,
    booking.additionalMessage ? `*Message:* ${booking.additionalMessage}` : null,
    ``,
    `Please confirm availability and required deposit details.`,
  ].filter(Boolean);

  return lines.join("\n");
}

export function slugifyCarName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatAdminDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function buildBookingReplyMessage(b: BookingEnquiry): string {
  return `Hello ${b.customerName}, regarding your Rentzo Raipur 04 enquiry for ${b.carName} (${b.duration}, Pickup: ${b.pickupDate} at ${b.pickupTime}).`;
}
