import { NextResponse } from "next/server";
import {
  createSessionToken,
  getAuthConfig,
  SESSION_COOKIE_NAME,
  timingSafeStringEqual,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter the admin password." }, { status: 400 });
    }

    const { adminPassword, sessionSecret, usingConfiguredPassword } = await getAuthConfig();

    if (!adminPassword || !usingConfiguredPassword) {
      return NextResponse.json(
        {
          error:
            "Admin password is not configured on this server. Set ADMIN_PASSWORD (and SESSION_SECRET) in .dev.vars for local dev or via `wrangler secret put ADMIN_PASSWORD` for Cloudflare Workers.",
          code: "MISSING_ADMIN_SECRET",
        },
        { status: 503 }
      );
    }

    const matches = await timingSafeStringEqual(parsed.data.password, adminPassword);
    if (!matches) {
      return NextResponse.json({ error: "Incorrect password. Please try again." }, { status: 401 });
    }

    const { token, maxAge } = await createSessionToken(sessionSecret);
    const isHttps = request.url.startsWith("https://");

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge,
    });
    return response;
  } catch (err) {
    console.error(JSON.stringify({ event: "admin_login_error", error: String(err) }));
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
