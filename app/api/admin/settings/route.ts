import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { updateSettings } from "@/lib/store";
import { settingsSchema } from "@/lib/validation";

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid settings payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const saved = await updateSettings(parsed.data);
    return NextResponse.json({ ok: true, settings: saved });
  } catch (err) {
    console.error(JSON.stringify({ event: "admin_settings_error", error: String(err) }));
    return NextResponse.json({ error: "Failed to update settings." }, { status: 500 });
  }
}
