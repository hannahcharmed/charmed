import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, BarChart2, Calendar } from "lucide-react";
import { formatCurrency, formatShortDate, PLATFORM_LABELS } from "@/lib/utils";
import { RevenueFilters } from "@/components/revenue/RevenueFilters";
import { AddRevenueButton } from "@/components/revenue/AddRevenueButton";

interface SearchParams {
  searchParams: { creatorId?: string; platform?: string; month?: string };
}

export default async function RevenuePage({ searchParams }: SearchParams) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const userCreatorId = (session?.user as any)?.creatorId;
  const isCreator = role === "CREATOR";

  const selectedCreatorId = isCreator ? userCreatorId : searchParams.creatorId;
  const selectedPlatform = searchParams.platform;

  const now = new Date();
  const monthParam = searchParams.month;
  let monthStart: Date, monthEnd: Date;
  if (monthParam) {
    const [year, month] = monthParam.split("-").map(Number);
    monthStart = new Date(year, month - 1, 1);
    monthEnd = new Date(year, month, 0, 23, 59, 59);
  } else {
    monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  }

  const where: any = { date: { gte: monthStart, lte: monthEnd } };
  if (selectedCreatorId) where.creatorId = selectedCreatorId;
  if (selectedPlatform) where.platform = selectedPlatform;

  const entries = await prisma.revenueEntry.findMany({
    where,
    include: { creator: true },
    orderBy: { date: "desc" },
  });

  const creators = isCreator ? [] : await prisma.creator.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });

  const totalRevenue = entries.reduce((sum, e) => sum + e.amount, 0);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayRevenue = entries.filter(e => new Date(e.date) >= todayStart).reduce((sum, e) => sum + e.amount, 0);

  const byPlatform = entries.reduce((acc, e) => {
    acc[e.platform] = (acc[e.platform] ?? 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const byCategory = entries.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const topPlatform = Object.entries(byPlatform).sort((a, b) => b[1] - a[1])[0];

  return (
    <div>
      <TopBar title="Revenue" subtitle="Track creator earnings across all platforms" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Month Total" value={formatCurrency(totalRevenue)} icon={DollarSign} iconColor="text-green-600" iconBg="bg-green-50" />
          <StatCard title="Today" value={formatCurrency(todayRevenue)} icon={Calendar} iconColor="text-violet-600" iconBg="bg-violet-50" />
          <StatCard title="Top Platform" value={topPlatform ? PLATFORM_LABELS[topPlatform[0]] : "—"} icon={TrendingUp} iconColor="text-blue-600" iconBg="bg-blue-50" change={topPlatform ? formatCurrency(topPlatform[1]) : ""} changeType="neutral" />
          <StatCard title="Entries" value={String(entries.length)} icon={BarChart2} iconColor="text-orange-600" iconBg="bg-orange-50" />
        </div>

        {/* Filters & Add */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <RevenueFilters creators={creators} selectedCreatorId={selectedCreatorId} selectedPlatform={selectedPlatform} currentMonth={monthParam ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`} />
          {!isCreator && <AddRevenueButton creators={creators} />}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue by Platform */}
          <Card>
            <CardHeader><CardTitle>By Platform</CardTitle></CardHeader>
            <CardContent className="p-0">
              {Object.entries(byPlatform).length === 0 ? (
                <p className="px-6 py-4 text-sm text-gray-500">No data</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {Object.entries(byPlatform).sort((a, b) => b[1] - a[1]).map(([platform, amount]) => (
                    <div key={platform} className="flex items-center justify-between px-6 py-3">
                      <span className="text-sm text-gray-700">{PLATFORM_LABELS[platform]}</span>
                      <span className="text-sm font-semibold text-green-700">{formatCurrency(amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Revenue by Category */}
          <Card>
            <CardHeader><CardTitle>By Category</CardTitle></CardHeader>
            <CardContent className="p-0">
              {Object.entries(byCategory).length === 0 ? (
                <p className="px-6 py-4 text-sm text-gray-500">No data</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([cat, amount]) => (
                    <div key={cat} className="flex items-center justify-between px-6 py-3">
                      <span className="text-sm text-gray-700">{cat}</span>
                      <span className="text-sm font-semibold text-green-700">{formatCurrency(amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* All entries */}
          <Card className="lg:col-span-1">
            <CardHeader><CardTitle>Recent Entries</CardTitle></CardHeader>
            <CardContent className="p-0">
              {entries.length === 0 ? (
                <p className="px-6 py-4 text-sm text-gray-500">No entries found</p>
              ) : (
                <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                  {entries.slice(0, 15).map((entry) => (
                    <div key={entry.id} className="flex items-center gap-3 px-6 py-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{entry.category}</p>
                        <p className="text-xs text-gray-500">{entry.creator.name} · {PLATFORM_LABELS[entry.platform]} · {formatShortDate(entry.date)}</p>
                      </div>
                      <span className="text-sm font-semibold text-green-700">{formatCurrency(entry.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
