import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { creatorId, platform, contentType, title, description, tags } = body;

  if (!creatorId || !platform || !title || !contentType) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const item = await prisma.evergreenContent.create({
    data: {
      creatorId,
      platform,
      contentType,
      title,
      description: description || null,
      tags: tags || "[]",
    },
  });

  return NextResponse.json(item, { status: 201 });
}
