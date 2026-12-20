import { NextResponse } from "next/server";
import { buildBookingWhatsAppMessage, buildWhatsAppUrl, formatINR } from "@/lib/format";
import { addBooking, getPublicSiteData } from "@/lib/store";
import { bookingInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = bookingInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check the booking details and try again.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    // Honeypot triggered — pretend success silently
    if (input.website && input.website.length > 0) {
      return NextResponse.json({ ok: true, whatsappUrl: "" });
    }

    const site = await getPublicSiteData();
    const car =
      site.cars.find((c) => c.id === input.carId || c.slug === input.carId) ?? null;

    if (!car) {
      return NextResponse.json(
        { error: "Selected car model is no longer available." },
        { status: 400 }
      );
    }

    const normalizedMobile = input.mobileNumber
      .replace(/[\s\-+()]/g, "")
      .replace(/^91/, "");

    const rawRate = input.duration === "12 Hours" ? car.price12h : car.price24h;
    const kmLimit =
      input.duration === "12 Hours" ? site.settings.packages.km12h : site.settings.packages.km24h;
    const estimatedPriceLabel =
      !car.priceOnRequest && typeof rawRate === "number" && rawRate > 0
        ? `${formatINR(rawRate)} (${kmLimit} KM included)`
        : "Confirm price on WhatsApp";

    const enquiry = await addBooking({
      id: `bk-${crypto.randomUUID().slice(0, 8)}`,
      customerName: input.customerName,
      mobileNumber: normalizedMobile,
      carId: car.id,
      carName: car.name,
      pickupDate: input.pickupDate,
      pickupTime: input.pickupTime,
      duration: input.duration,
      returnDate: input.returnDate,
      additionalMessage: input.additionalMessage,
      estimatedPriceLabel,
      status: "New",
      createdAt: new Date().toISOString(),
    });

    const message = buildBookingWhatsAppMessage({
      customerName: enquiry.customerName,
      mobileNumber: enquiry.mobileNumber,
      carName: enquiry.carName,
      pickupDate: enquiry.pickupDate,
      pickupTime: enquiry.pickupTime,
      duration: enquiry.duration,
      returnDate: enquiry.returnDate,
      additionalMessage: enquiry.additionalMessage,
      estimatedPriceLabel: enquiry.estimatedPriceLabel,
    });

    const whatsappUrl = buildWhatsAppUrl(site.settings.business.whatsappNumber, message);

    return NextResponse.json({
      ok: true,
      bookingId: enquiry.id,
      estimatedPriceLabel,
      whatsappUrl,
      whatsappMessage: message,
    });
  } catch (err) {
    console.error(JSON.stringify({ event: "booking_post_error", error: String(err) }));
    return NextResponse.json(
      { error: "Unable to process booking inquiry. Please try again." },
      { status: 500 }
    );
  }
}
