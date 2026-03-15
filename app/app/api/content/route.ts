import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { creatorId, platform, contentType, title, caption, notes, status, scheduledAt } = body;

  if (!creatorId || !platform || !title || !contentType) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const post = await prisma.contentPost.create({
    data: {
      creatorId,
      authorId: (session.user as any).id,
      platform,
      contentType,
      title,
      caption: caption || null,
      notes: notes || null,
      status: status || "DRAFT",
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    },
  });

  return NextResponse.json(post, { status: 201 });
}
