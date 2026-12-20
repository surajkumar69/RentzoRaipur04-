import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { slugifyCarName } from "@/lib/format";
import { deleteCar, updateCar } from "@/lib/store";
import { carPatchSchema } from "@/lib/validation";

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
    const parsed = carPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid car update.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const patch = { ...parsed.data } as Record<string, unknown>;
    if (typeof parsed.data.name === "string") {
      patch.slug = slugifyCarName(parsed.data.name) || id;
    }
    if (parsed.data.priceOnRequest === true) {
      patch.price12h = null;
      patch.price24h = null;
    }

    const updated = await updateCar(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Car not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, car: updated });
  } catch (err) {
    console.error(JSON.stringify({ event: "admin_patch_car_error", error: String(err) }));
    return NextResponse.json({ error: "Failed to update car." }, { status: 500 });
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
  const removed = await deleteCar(id);
  if (!removed) {
    return NextResponse.json({ error: "Car not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
