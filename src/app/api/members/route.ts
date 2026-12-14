import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { computeDashboardSummary } from "@/lib/member-dto";
import { serializeMember } from "@/lib/member-serializer";
import { normalizePhone } from "@/lib/phone";
import {
  encryptMemberPin,
  generateRandomPin,
  hashMemberPin,
} from "@/lib/pin";
import {
  addMonthsToDateKey,
  getLocalTodayDateKey,
  getPlanConfig,
  isValidPlan,
  parseDateKeyToUtcNoon,
} from "@/lib/plans";
import { prisma } from "@/lib/prisma";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const todayKey = getLocalTodayDateKey();
  const rows = await prisma.member.findMany({
    orderBy: [{ endDate: "asc" }, { createdAt: "desc" }],
  });

  const members = rows.map((row) => serializeMember(row, todayKey, true));
  const summary = computeDashboardSummary(members);

  return NextResponse.json({ members, summary, todayKey });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const fullName =
      typeof body.fullName === "string" ? body.fullName.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const phoneNormalized = normalizePhone(phone);
    const email =
      typeof body.email === "string" && body.email.trim().length > 0
        ? body.email.trim()
        : null;
    const notes =
      typeof body.notes === "string" && body.notes.trim().length > 0
        ? body.notes.trim()
        : null;
    const planRaw = typeof body.plan === "string" ? body.plan : "1_MONTH";
    const rawPin =
      typeof body.accessPin === "string" ? body.accessPin.trim() : "";

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Member full name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (phoneNormalized.length < 8) {
      return NextResponse.json(
        { error: "Please enter a valid phone number (e.g. +216 20 000 000)." },
        { status: 400 }
      );
    }
    if (rawPin.length > 0 && rawPin.length < 4) {
      return NextResponse.json(
        { error: "Member PIN / password must be at least 4 characters." },
        { status: 400 }
      );
    }
    if (!isValidPlan(planRaw)) {
      return NextResponse.json(
        { error: "Invalid subscription plan selected." },
        { status: 400 }
      );
    }

    const existingPhone = await prisma.member.findUnique({
      where: { phoneNormalized },
    });
    if (existingPhone) {
      return NextResponse.json(
        { error: "A member with this phone number already exists." },
        { status: 409 }
      );
    }

    const accessPin = rawPin || generateRandomPin();
    const planConfig = getPlanConfig(planRaw);
    const startDateKey =
      typeof body.startDate === "string" && DATE_RE.test(body.startDate)
        ? body.startDate
        : getLocalTodayDateKey();

    const endDateKey =
      typeof body.endDate === "string" && DATE_RE.test(body.endDate)
        ? body.endDate
        : addMonthsToDateKey(startDateKey, planConfig.months);

    if (endDateKey < startDateKey) {
      return NextResponse.json(
        { error: "End date cannot be earlier than start date." },
        { status: 400 }
      );
    }

    const pricePaid =
      typeof body.pricePaid === "number" &&
      Number.isFinite(body.pricePaid) &&
      body.pricePaid >= 0
        ? Math.round(body.pricePaid)
        : planConfig.price;

    const created = await prisma.member.create({
      data: {
        fullName,
        phone,
        phoneNormalized,
        email,
        pinHash: hashMemberPin(accessPin),
        pinEncrypted: encryptMemberPin(accessPin),
        plan: planConfig.id,
        startDate: parseDateKeyToUtcNoon(startDateKey),
        endDate: parseDateKeyToUtcNoon(endDateKey),
        pricePaid,
        notes,
      },
    });

    return NextResponse.json(
      { member: serializeMember(created, getLocalTodayDateKey(), true) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/members failed:", err);
    return NextResponse.json(
      { error: "Failed to create member." },
      { status: 500 }
    );
  }
}
