import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { serializeMember } from "@/lib/member-serializer";
import {
  addMonthsToDateKey,
  getLocalTodayDateKey,
  getPlanByMonths,
  getPlanConfig,
  parseDateKeyToUtcNoon,
  toDateKey,
} from "@/lib/plans";
import { prisma } from "@/lib/prisma";

export async function POST(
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

    const body = (await request.json()) as { months?: unknown };
    const months =
      body.months === 1 || body.months === 3 || body.months === 12
        ? body.months
        : null;

    if (!months) {
      return NextResponse.json(
        { error: "Renewal duration must be 1, 3, or 12 months." },
        { status: 400 }
      );
    }

    const todayKey = getLocalTodayDateKey();
    const currentEndKey = toDateKey(existing.endDate);
    const isCurrentlyExpired = currentEndKey < todayKey;

    // Expired members renew starting today; active/expiring members extend seamlessly from their current end date.
    const newStartKey = isCurrentlyExpired
      ? todayKey
      : toDateKey(existing.startDate);
    const anchorDateKey = isCurrentlyExpired ? todayKey : currentEndKey;
    const newEndKey = addMonthsToDateKey(anchorDateKey, months);

    const nextPlanId = getPlanByMonths(months);
    const nextPlan = getPlanConfig(nextPlanId);

    const updated = await prisma.member.update({
      where: { id },
      data: {
        plan: nextPlan.id,
        startDate: parseDateKeyToUtcNoon(newStartKey),
        endDate: parseDateKeyToUtcNoon(newEndKey),
        pricePaid: nextPlan.price,
      },
    });

    return NextResponse.json({
      member: serializeMember(updated, todayKey, true),
      extendedFrom: anchorDateKey,
    });
  } catch (err) {
    console.error("POST /api/members/[id]/renew failed:", err);
    return NextResponse.json(
      { error: "Failed to renew subscription." },
      { status: 500 }
    );
  }
}
