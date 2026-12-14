import crypto from "crypto";

function getSecretKey(): Buffer {
  const secret =
    process.env.AUTH_SECRET ||
    "apex-athletics-session-secret-2026-change-in-production";
  return crypto.createHash("sha256").update(secret).digest();
}

export function generateRandomPin(): string {
  return String(crypto.randomInt(1000, 10000));
}

export function hashMemberPin(pin: string): string {
  return crypto.createHash("sha256").update(`apex-pin:${pin}`).digest("hex");
}

export function verifyMemberPin(input: string, storedHash: string): boolean {
  const candidate = Buffer.from(hashMemberPin(input));
  const expected = Buffer.from(storedHash);
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

export function encryptMemberPin(pin: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getSecretKey(), iv);
  const encrypted = Buffer.concat([cipher.update(pin, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString(
    "base64url"
  )}`;
}

export function decryptMemberPin(payload: string): string {
  const parts = payload.split(".");
  if (parts.length !== 3) return "";
  try {
    const [ivStr, tagStr, dataStr] = parts;
    const iv = Buffer.from(ivStr, "base64url");
    const tag = Buffer.from(tagStr, "base64url");
    const encrypted = Buffer.from(dataStr, "base64url");
    const decipher = crypto.createDecipheriv("aes-256-gcm", getSecretKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString(
      "utf8"
    );
  } catch {
    return "";
  }
}
