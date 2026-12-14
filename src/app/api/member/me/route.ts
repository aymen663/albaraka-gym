import { NextResponse } from "next/server";
import { getAuthenticatedMemberId } from "@/lib/auth";
import { serializeMember } from "@/lib/member-serializer";
import { getLocalTodayDateKey } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const memberId = await getAuthenticatedMemberId();
  if (!memberId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const member = await prisma.member.findUnique({ where: { id: memberId } });
  if (!member) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  const todayKey = getLocalTodayDateKey();
  return NextResponse.json(
    { member: serializeMember(member, todayKey, false), todayKey },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
