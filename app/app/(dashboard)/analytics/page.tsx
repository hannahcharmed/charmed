import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, DollarSign, Users, TrendingUp, MessageSquare } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { AnalyticsCharts } from "@/components/analytics/AnalyticsCharts";

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const userCreatorId = (session?.user as any)?.creatorId;
  const isCreator = role === "CREATOR";

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const revenueWhere: any = { date: { gte: last30Days } };
  if (isCreator && userCreatorId) revenueWhere.creatorId = userCreatorId;

  const revenueEntries = await prisma.revenueEntry.findMany({
    where: revenueWhere,
    include: { creator: true },
    orderBy: { date: "asc" },
  });

  const totalRevenue = revenueEntries.reduce((sum, e) => sum + e.amount, 0);

  // Revenue by day (last 30 days)
  const revenueByDay: Record<string, number> = {};
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = date.toISOString().split("T")[0];
    revenueByDay[key] = 0;
  }
  revenueEntries.forEach(e => {
    const key = new Date(e.date).toISOString().split("T")[0];
    if (revenueByDay[key] !== undefined) {
      revenueByDay[key] += e.amount;
    }
  });

  const dailyData = Object.entries(revenueByDay).map(([date, amount]) => ({
    date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    amount: Math.round(amount * 100) / 100,
  }));

  // Revenue by platform
  const byPlatform = revenueEntries.reduce((acc, e) => {
    acc[e.platform] = (acc[e.platform] ?? 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const platformData = Object.entries(byPlatform).map(([platform, amount]) => ({
    platform: { TIKTOK: "TikTok", INSTAGRAM: "Instagram", SNAPCHAT: "Snapchat", PASSES: "Passes", FANFIX: "FanFix", OTHER: "Other" }[platform] ?? platform,
    amount: Math.round(amount * 100) / 100,
  })).sort((a, b) => b.amount - a.amount);

  // Creator leaderboard
  const creatorRevenue = revenueEntries.reduce((acc, e) => {
    const name = e.creator.name;
    acc[name] = (acc[name] ?? 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const leaderboard = Object.entries(creatorRevenue)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const messagingTotal = await prisma.messagingLog.aggregate({
    where: isCreator && userCreatorId ? { creatorId: userCreatorId } : {},
    _sum: { revenue: true },
  });

  const postCount = await prisma.contentPost.count({
    where: { ...(isCreator && userCreatorId ? { creatorId: userCreatorId } : {}), status: "POSTED" },
  });

  const dealCount = await prisma.brandDeal.count({
    where: { ...(isCreator && userCreatorId ? { creatorId: userCreatorId } : {}), status: { in: ["ACTIVE", "COMPLETED"] } },
  });

  return (
    <div>
      <TopBar title="Analytics" subtitle="Performance overview across all creators and platforms" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="30-Day Revenue" value={formatCurrency(totalRevenue)} icon={DollarSign} iconColor="text-green-600" iconBg="bg-green-50" />
          <StatCard title="Messaging Revenue" value={formatCurrency(messagingTotal._sum.revenue ?? 0)} icon={MessageSquare} iconColor="text-violet-600" iconBg="bg-violet-50" />
          <StatCard title="Posts Published" value={String(postCount)} icon={TrendingUp} iconColor="text-blue-600" iconBg="bg-blue-50" />
          <StatCard title="Active/Completed Deals" value={String(dealCount)} icon={BarChart3} iconColor="text-orange-600" iconBg="bg-orange-50" />
        </div>

        <AnalyticsCharts dailyData={dailyData} platformData={platformData} />

        {!isCreator && leaderboard.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Creator Revenue Leaderboard (30 days)</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {leaderboard.map(([name, amount], i) => (
                  <div key={name} className="flex items-center gap-4 px-6 py-3">
                    <span className="text-lg font-bold text-gray-300 w-6">#{i + 1}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{name}</p>
                      <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                        <div className="bg-violet-600 h-1.5 rounded-full" style={{ width: `${(amount / leaderboard[0][1]) * 100}%` }} />
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-green-700">{formatCurrency(amount)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
