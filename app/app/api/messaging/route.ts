import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { creatorId, chatterId, platform, messageType, subject, notes, revenue, sentAt } = body;

  if (!creatorId || !platform || !messageType) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const log = await prisma.messagingLog.create({
    data: {
      creatorId,
      chatterId: chatterId || null,
      platform,
      messageType,
      subject: subject || null,
      notes: notes || null,
      revenue: revenue || 0,
      sentAt: sentAt ? new Date(sentAt) : new Date(),
    },
  });

  return NextResponse.json(log, { status: 201 });
}
