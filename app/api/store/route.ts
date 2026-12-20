import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/store";

export async function GET() {
  const data = await getPublicSiteData();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
