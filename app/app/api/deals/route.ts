import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { creatorId, brand, campaignName, platform, status, dealValue, deliverables, startDate, endDate, contractNotes } = body;

  if (!creatorId || !brand) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const deal = await prisma.brandDeal.create({
    data: {
      creatorId,
      managedById: (session.user as any).id,
      brand,
      campaignName: campaignName || null,
      platform: platform || null,
      status: status || "PROSPECTING",
      dealValue: dealValue ? parseFloat(dealValue) : null,
      deliverables: deliverables || null,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      contractNotes: contractNotes || null,
    },
  });

  return NextResponse.json(deal, { status: 201 });
}
