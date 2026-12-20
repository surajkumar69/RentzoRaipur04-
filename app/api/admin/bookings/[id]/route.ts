import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteBooking, updateBookingStatus } from "@/lib/store";
import { bookingStatusSchema } from "@/lib/validation";

const patchSchema = z.object({
  status: bookingStatusSchema,
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    const updated = await updateBookingStatus(id, parsed.data.status);
    if (!updated) {
      return NextResponse.json({ error: "Booking enquiry not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, booking: updated });
  } catch (err) {
    console.error(JSON.stringify({ event: "admin_patch_booking_error", error: String(err) }));
    return NextResponse.json({ error: "Failed to update booking." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const removed = await deleteBooking(id);
  if (!removed) {
    return NextResponse.json({ error: "Booking enquiry not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
