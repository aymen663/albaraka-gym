import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const inquiries = await prisma.inquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  return NextResponse.json({ inquiries });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const contact =
      typeof body.contact === "string" ? body.contact.trim() : "";
    const plan =
      typeof body.plan === "string" && body.plan.trim()
        ? body.plan.trim()
        : null;
    const message =
      typeof body.message === "string" ? body.message.trim() : "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (contact.length < 4) {
      return NextResponse.json(
        { error: "Please enter a phone number or email address." },
        { status: 400 }
      );
    }
    if (message.length < 4) {
      return NextResponse.json(
        { error: "Please add a short message or goal." },
        { status: 400 }
      );
    }

    const inquiry = await prisma.inquiry.create({
      data: { name, contact, plan, message },
    });

    return NextResponse.json({ ok: true, inquiry }, { status: 201 });
  } catch (err) {
    console.error("POST /api/contact failed:", err);
    return NextResponse.json(
      { error: "Unable to submit your message right now." },
      { status: 500 }
    );
  }
}
