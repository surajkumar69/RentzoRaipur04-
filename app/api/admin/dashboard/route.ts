import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getStorePersistenceMode, readStore } from "@/lib/store";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [store, persistenceMode] = await Promise.all([readStore(), getStorePersistenceMode()]);
  return NextResponse.json(
    { ...store, persistenceMode },
    { headers: { "Cache-Control": "no-store" } }
  );
}
