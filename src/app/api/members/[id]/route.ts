import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { serializeMember } from "@/lib/member-serializer";
import { normalizePhone } from "@/lib/phone";
import { encryptMemberPin, hashMemberPin } from "@/lib/pin";
import {
  addMonthsToDateKey,
  getLocalTodayDateKey,
  getPlanConfig,
  isValidPlan,
  parseDateKeyToUtcNoon,
  toDateKey,
} from "@/lib/plans";
import { prisma } from "@/lib/prisma";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.member.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const fullName =
      typeof body.fullName === "string"
        ? body.fullName.trim()
        : existing.fullName;
    const phone =
      typeof body.phone === "string" ? body.phone.trim() : existing.phone;
    const phoneNormalized = normalizePhone(phone);
    const email =
      body.email === null
        ? null
        : typeof body.email === "string"
        ? body.email.trim() || null
        : existing.email;
    const notes =
      body.notes === null
        ? null
        : typeof body.notes === "string"
        ? body.notes.trim() || null
        : existing.notes;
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
        { error: "Please enter a valid phone number." },
        { status: 400 }
      );
    }
    if (rawPin.length > 0 && rawPin.length < 4) {
      return NextResponse.json(
        { error: "Member PIN / password must be at least 4 characters." },
        { status: 400 }
      );
    }

    if (phoneNormalized !== existing.phoneNormalized) {
      const duplicate = await prisma.member.findUnique({
        where: { phoneNormalized },
      });
      if (duplicate && duplicate.id !== id) {
        return NextResponse.json(
          { error: "Another member already uses this phone number." },
          { status: 409 }
        );
      }
    }

    const plan =
      typeof body.plan === "string" && isValidPlan(body.plan)
        ? body.plan
        : isValidPlan(existing.plan)
        ? existing.plan
        : "1_MONTH";

    const planConfig = getPlanConfig(plan);

    const startDateKey =
      typeof body.startDate === "string" && DATE_RE.test(body.startDate)
        ? body.startDate
        : toDateKey(existing.startDate);

    const endDateKey =
      typeof body.endDate === "string" && DATE_RE.test(body.endDate)
        ? body.endDate
        : body.plan && body.plan !== existing.plan
        ? addMonthsToDateKey(startDateKey, planConfig.months)
        : toDateKey(existing.endDate);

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
        : existing.plan !== plan
        ? planConfig.price
        : existing.pricePaid;

    const pinUpdate =
      rawPin.length >= 4
        ? {
            pinHash: hashMemberPin(rawPin),
            pinEncrypted: encryptMemberPin(rawPin),
          }
        : {};

    const updated = await prisma.member.update({
      where: { id },
      data: {
        fullName,
        phone,
        phoneNormalized,
        email,
        plan,
        startDate: parseDateKeyToUtcNoon(startDateKey),
        endDate: parseDateKeyToUtcNoon(endDateKey),
        pricePaid,
        notes,
        ...pinUpdate,
      },
    });

    return NextResponse.json({
      member: serializeMember(updated, getLocalTodayDateKey(), true),
    });
  } catch (err) {
    console.error("PATCH /api/members/[id] failed:", err);
    return NextResponse.json(
      { error: "Failed to update member." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.member.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    await prisma.member.delete({ where: { id } });
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    console.error("DELETE /api/members/[id] failed:", err);
    return NextResponse.json(
      { error: "Failed to delete member." },
      { status: 500 }
    );
  }
}
