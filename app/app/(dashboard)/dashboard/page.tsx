import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Users, FileText, MessageSquare, TrendingUp, Handshake } from "lucide-react";
import { formatCurrency, formatShortDate, PLATFORM_LABELS } from "@/lib/utils";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const creatorId = (session?.user as any)?.creatorId;
  const isCreator = role === "CREATOR";

  // Fetch stats
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  let totalRevenue = 0;
  let todayRevenue = 0;
  let creatorCount = 0;
  let activeDeals = 0;
  let pendingPosts = 0;

  if (isCreator && creatorId) {
    const [todayRev, monthRev, posts, deals] = await Promise.all([
      prisma.revenueEntry.aggregate({
        where: { creatorId, date: { gte: todayStart } },
        _sum: { amount: true },
      }),
      prisma.revenueEntry.aggregate({
        where: { creatorId, date: { gte: monthStart } },
        _sum: { amount: true },
      }),
      prisma.contentPost.count({ where: { creatorId, status: { in: ["DRAFT", "SCHEDULED"] } } }),
      prisma.brandDeal.count({ where: { creatorId, status: "ACTIVE" } }),
    ]);
    todayRevenue = todayRev._sum.amount ?? 0;
    totalRevenue = monthRev._sum.amount ?? 0;
    pendingPosts = posts;
    activeDeals = deals;
  } else {
    const [todayRev, monthRev, creators, deals, posts] = await Promise.all([
      prisma.revenueEntry.aggregate({
        where: { date: { gte: todayStart } },
        _sum: { amount: true },
      }),
      prisma.revenueEntry.aggregate({
        where: { date: { gte: monthStart } },
        _sum: { amount: true },
      }),
      prisma.creator.count({ where: { isActive: true } }),
      prisma.brandDeal.count({ where: { status: "ACTIVE" } }),
      prisma.contentPost.count({ where: { status: { in: ["DRAFT", "SCHEDULED"] } } }),
    ]);
    todayRevenue = todayRev._sum.amount ?? 0;
    totalRevenue = monthRev._sum.amount ?? 0;
    creatorCount = creators;
    activeDeals = deals;
    pendingPosts = posts;
  }

  // Fetch recent activity
  const recentPosts = await prisma.contentPost.findMany({
    where: isCreator && creatorId ? { creatorId } : {},
    include: { creator: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const recentRevenue = await prisma.revenueEntry.findMany({
    where: isCreator && creatorId ? { creatorId } : {},
    include: { creator: true },
    orderBy: { date: "desc" },
    take: 5,
  });

  const activeCreators = isCreator ? [] : await prisma.creator.findMany({
    where: { isActive: true },
    take: 5,
  });

  const statusVariant = (s: string) => {
    if (s === "POSTED") return "success";
    if (s === "SCHEDULED") return "default";
    if (s === "DRAFT") return "secondary";
    return "secondary";
  };

  return (
    <div>
      <TopBar
        title={isCreator ? `Welcome back, ${session?.user?.name}` : "Dashboard"}
        subtitle={isCreator ? "Your creator overview" : "Agency overview"}
      />
      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Today's Revenue"
            value={formatCurrency(todayRevenue)}
            icon={DollarSign}
            iconColor="text-green-600"
            iconBg="bg-green-50"
            change="Paywall platforms"
            changeType="neutral"
          />
          <StatCard
            title="Month Revenue"
            value={formatCurrency(totalRevenue)}
            icon={TrendingUp}
            iconColor="text-violet-600"
            iconBg="bg-violet-50"
            change="All platforms"
            changeType="up"
          />
          {!isCreator && (
            <StatCard
              title="Active Creators"
              value={String(creatorCount)}
              icon={Users}
              iconColor="text-blue-600"
              iconBg="bg-blue-50"
            />
          )}
          <StatCard
            title="Active Deals"
            value={String(activeDeals)}
            icon={Handshake}
            iconColor="text-orange-600"
            iconBg="bg-orange-50"
          />
          <StatCard
            title="Pending Posts"
            value={String(pendingPosts)}
            icon={FileText}
            iconColor="text-pink-600"
            iconBg="bg-pink-50"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Content */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Content</CardTitle>
              <Link href="/content" className="text-xs text-violet-600 hover:underline">View all</Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {recentPosts.length === 0 && (
                  <p className="px-6 py-4 text-sm text-gray-500">No posts yet</p>
                )}
                {recentPosts.map((post) => (
                  <div key={post.id} className="flex items-center gap-3 px-6 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{post.title}</p>
                      <p className="text-xs text-gray-500">{post.creator.name} · {PLATFORM_LABELS[post.platform]}</p>
                    </div>
                    <Badge variant={statusVariant(post.status) as any}>{post.status}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Revenue */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Revenue</CardTitle>
              <Link href="/revenue" className="text-xs text-violet-600 hover:underline">View all</Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {recentRevenue.length === 0 && (
                  <p className="px-6 py-4 text-sm text-gray-500">No revenue logged yet</p>
                )}
                {recentRevenue.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-3 px-6 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{entry.category}</p>
                      <p className="text-xs text-gray-500">{entry.creator.name} · {PLATFORM_LABELS[entry.platform]} · {formatShortDate(entry.date)}</p>
                    </div>
                    <span className="text-sm font-semibold text-green-700">{formatCurrency(entry.amount)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Active Creators (team only) */}
        {!isCreator && activeCreators.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Active Creators</CardTitle>
              <Link href="/creators" className="text-xs text-violet-600 hover:underline">View all</Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {activeCreators.map((creator) => {
                  const platforms = JSON.parse(creator.platforms) as string[];
                  return (
                    <div key={creator.id} className="flex items-center gap-4 px-6 py-3">
                      <div className="w-9 h-9 bg-violet-100 rounded-full flex items-center justify-center text-sm font-bold text-violet-700">
                        {creator.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{creator.name}</p>
                        <p className="text-xs text-gray-500">{creator.handle} · {platforms.map(p => PLATFORM_LABELS[p]).join(", ")}</p>
                      </div>
                      <Badge variant="success">Active</Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
