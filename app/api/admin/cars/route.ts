import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { slugifyCarName } from "@/lib/format";
import { addCar } from "@/lib/store";
import { carInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = carInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid car details.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const id = `car-${crypto.randomUUID().slice(0, 8)}`;
    const slug = slugifyCarName(input.name) || id;

    const newCar = {
      id,
      slug: `${slug}-${id.slice(-4)}`,
      name: input.name,
      category: input.category,
      price12h: input.priceOnRequest ? null : input.price12h,
      price24h: input.priceOnRequest ? null : input.price24h,
      priceOnRequest: input.priceOnRequest || (input.price12h === null && input.price24h === null),
      image: input.image,
      imageAlt: input.imageAlt || `${input.name} self-drive rental car`,
      seats: input.seats,
      transmission: input.transmission,
      fuel: input.fuel,
      badge: input.badge || "Top Model",
      featured: input.featured,
      available: input.available,
      sortOrder: input.sortOrder,
    };

    const cars = await addCar(newCar);
    return NextResponse.json({ ok: true, car: newCar, cars }, { status: 201 });
  } catch (err) {
    console.error(JSON.stringify({ event: "admin_add_car_error", error: String(err) }));
    return NextResponse.json({ error: "Failed to add car." }, { status: 500 });
  }
}
