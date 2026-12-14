import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "apex_admin_session";
export const MEMBER_COOKIE_NAME = "apex_member_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    "apex-athletics-session-secret-2026-change-in-production"
  );
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value).digest();
}

export function verifyAdminPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length === 0) {
    console.error("ADMIN_PASSWORD environment variable is not set.");
    return false;
  }
  return crypto.timingSafeEqual(sha256(input), sha256(expected));
}

function signPayload(data: Record<string, unknown>): {
  token: string;
  expiresAt: number;
} {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ ...data, exp: expiresAt })
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("base64url");

  return { token: `${payload}.${signature}`, expiresAt };
}

function verifySignedPayload(
  token: string | undefined
): Record<string, unknown> | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payload, signature] = parts;
  const expectedSignature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSignature);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as Record<string, unknown>;
    if (typeof decoded.exp !== "number" || decoded.exp <= Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function createSessionToken(): { token: string; expiresAt: number } {
  return signPayload({ role: "admin" });
}

export function verifySessionToken(token: string | undefined): boolean {
  const decoded = verifySignedPayload(token);
  return decoded?.role === "admin";
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function createMemberSessionToken(memberId: string): {
  token: string;
  expiresAt: number;
} {
  return signPayload({ role: "member", memberId });
}

export function verifyMemberSessionToken(
  token: string | undefined
): string | null {
  const decoded = verifySignedPayload(token);
  if (decoded?.role === "member" && typeof decoded.memberId === "string") {
    return decoded.memberId;
  }
  return null;
}

export async function getAuthenticatedMemberId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(MEMBER_COOKIE_NAME)?.value;
  return verifyMemberSessionToken(token);
}
