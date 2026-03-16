import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { creatorId, platform, category, amount, date, notes } = body;

  if (!creatorId || !platform || !category || !amount || !date) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const entry = await prisma.revenueEntry.create({
    data: {
      creatorId,
      platform,
      category,
      amount: parseFloat(amount),
      date: new Date(date),
      notes: notes || null,
    },
  });

  return NextResponse.json(entry, { status: 201 });
}
