import { NextResponse } from "next/server";
import {
  createMemberSessionToken,
  MEMBER_COOKIE_NAME,
} from "@/lib/auth";
import { normalizePhone } from "@/lib/phone";
import { verifyMemberPin } from "@/lib/pin";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      phone?: unknown;
      pin?: unknown;
    };
    const phoneInput = typeof body.phone === "string" ? body.phone.trim() : "";
    const pinInput = typeof body.pin === "string" ? body.pin.trim() : "";

    const normalized = normalizePhone(phoneInput);
    if (normalized.length < 8 || pinInput.length < 4) {
      return NextResponse.json(
        { error: "Please enter a valid phone number and PIN (min 4 characters)." },
        { status: 400 }
      );
    }

    const member = await prisma.member.findUnique({
      where: { phoneNormalized: normalized },
    });

    if (!member || !verifyMemberPin(pinInput, member.pinHash)) {
      return NextResponse.json(
        { error: "Invalid phone number or member PIN." },
        { status: 401 }
      );
    }

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");

    const { token } = createMemberSessionToken(member.id);
    const response = NextResponse.json({
      authenticated: true,
      memberId: member.id,
    });
    response.cookies.set({
      name: MEMBER_COOKIE_NAME,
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
      { error: "Unable to process member sign-in." },
      { status: 400 }
    );
  }
}
