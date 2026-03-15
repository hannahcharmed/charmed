import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = (session.user as any).role;
  if (role !== "ADMIN" && role !== "ACCOUNT_MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { name, handle, email, phone, bio, platforms } = body;

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const creator = await prisma.creator.create({
    data: {
      name,
      handle: handle || null,
      email: email || null,
      phone: phone || null,
      bio: bio || null,
      platforms: JSON.stringify(platforms || []),
    },
  });

  return NextResponse.json(creator, { status: 201 });
}
