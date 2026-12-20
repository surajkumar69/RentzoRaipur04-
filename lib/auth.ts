import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "rentzo_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

interface WorkerRuntimeEnv {
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
}

const g = globalThis as typeof globalThis & { __rentzoDevSecret?: string };

async function getWorkerEnv(): Promise<WorkerRuntimeEnv> {
  try {
    const mod = await import("cloudflare:workers");
    return (mod.env ?? {}) as WorkerRuntimeEnv;
  } catch {
    return {};
  }
}

export async function getAuthConfig(): Promise<{
  adminPassword: string | null;
  sessionSecret: string;
  usingConfiguredPassword: boolean;
}> {
  const env = await getWorkerEnv();
  const rawPassword = env.ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD ?? "";
  const rawSecret = env.SESSION_SECRET ?? process.env.SESSION_SECRET ?? "";

  if (!g.__rentzoDevSecret) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    g.__rentzoDevSecret = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  return {
    adminPassword: rawPassword.length > 0 ? rawPassword : null,
    sessionSecret: rawSecret.length >= 16 ? rawSecret : g.__rentzoDevSecret,
    usingConfiguredPassword: rawPassword.length > 0,
  };
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function timingSafeStringEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  if (bytesA.length !== bytesB.length) return false;
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

export async function createSessionToken(secret: string): Promise<{ token: string; maxAge: number }> {
  const payload = {
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    nonce: crypto.randomUUID(),
  };
  const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payloadB64));
  const sigB64 = toBase64Url(new Uint8Array(sig));
  return { token: `${payloadB64}.${sigB64}`, maxAge: SESSION_TTL_SECONDS };
}

export async function verifySessionToken(token: string | undefined, secret: string): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  const sigBytes = fromBase64Url(sigB64);
  const payloadBytes = fromBase64Url(payloadB64);
  if (!sigBytes || !payloadBytes) return false;

  const key = await importHmacKey(secret);
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    sigBytes.buffer.slice(sigBytes.byteOffset, sigBytes.byteOffset + sigBytes.byteLength) as ArrayBuffer,
    new TextEncoder().encode(payloadB64)
  );
  if (!valid) return false;

  try {
    const parsed = JSON.parse(new TextDecoder().decode(payloadBytes)) as {
      role?: string;
      exp?: number;
    };
    return (
      parsed.role === "admin" &&
      typeof parsed.exp === "number" &&
      parsed.exp > Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return false;
    const { sessionSecret } = await getAuthConfig();
    return await verifySessionToken(token, sessionSecret);
  } catch {
    return false;
  }
}

export function isLocalDevRequest(request: Request): boolean {
  try {
    const host = new URL(request.url).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "::1";
  } catch {
    return false;
  }
}
