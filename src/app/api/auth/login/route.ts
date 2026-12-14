import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  verifyAdminPassword,
} from "@/lib/auth";
import {
  checkAdminLoginRateLimit,
  clearAdminLoginRateLimit,
  getRateLimitClientKey,
  recordFailedAdminLogin,
} from "@/lib/rate-limit";

export async function POST(request: Request) {
  const clientKey = getRateLimitClientKey(request);
  const limitStatus = checkAdminLoginRateLimit(clientKey);

  if (!limitStatus.allowed) {
    const minutes = Math.ceil(limitStatus.retryAfterSeconds / 60);
    return NextResponse.json(
      {
        error: `Too many failed login attempts. Try again in ${minutes} minute${
          minutes > 1 ? "s" : ""
        }.`,
        remainingAttempts: 0,
        retryAfterSeconds: limitStatus.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(limitStatus.retryAfterSeconds),
        },
      }
    );
  }

  try {
    const body = (await request.json()) as { password?: unknown };
    const password = typeof body.password === "string" ? body.password : "";

    if (!password || !verifyAdminPassword(password)) {
      const failure = recordFailedAdminLogin(clientKey);
      const errorMsg =
        failure.remainingAttempts > 0
          ? `Invalid administrator password. ${failure.remainingAttempts} attempt${
              failure.remainingAttempts > 1 ? "s" : ""
            } remaining.`
          : "Too many failed login attempts. Login temporarily locked for 15 minutes.";

      return NextResponse.json(
        {
          error: errorMsg,
          remainingAttempts: failure.remainingAttempts,
        },
        { status: 401 }
      );
    }

    clearAdminLoginRateLimit(clientKey);

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");

    const { token } = createSessionToken();
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login request." },
      { status: 400 }
    );
  }
}
