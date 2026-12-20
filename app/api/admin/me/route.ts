import { NextResponse } from "next/server";
import { getAuthConfig, isAdminAuthenticated } from "@/lib/auth";
import { getStorePersistenceMode } from "@/lib/store";

export async function GET() {
  const [authenticated, authConfig, persistenceMode] = await Promise.all([
    isAdminAuthenticated(),
    getAuthConfig(),
    getStorePersistenceMode(),
  ]);
  return NextResponse.json(
    {
      authenticated,
      adminSecretConfigured: authConfig.usingConfiguredPassword,
      persistenceMode,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
