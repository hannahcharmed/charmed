import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { PLATFORM_LABELS, formatCurrency, formatDate, formatShortDate } from "@/lib/utils";
import { DollarSign, FileText, Handshake, TrendingUp } from "lucide-react";
import Link from "next/link";

interface Params {
  params: { id: string };
}

export default async function CreatorDetailPage({ params }: Params) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const userCreatorId = (session?.user as any)?.creatorId;

  // Creators can only see their own profile
  if (role === "CREATOR" && userCreatorId !== params.id) notFound();

  const creator = await prisma.creator.findUnique({
    where: { id: params.id },
    include: {
      ttk: { orderBy: { category: "asc" } },
      contentPosts: { orderBy: { createdAt: "desc" }, take: 5 },
      revenueEntries: { orderBy: { date: "desc" }, take: 10 },
      brandDeals: { orderBy: { createdAt: "desc" }, take: 5 },
      assignments: { include: { user: true } },
    },
  });

  if (!creator) notFound();

  const platforms = JSON.parse(creator.platforms) as string[];
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const monthRevenue = creator.revenueEntries
    .filter(e => new Date(e.date) >= monthStart)
    .reduce((sum, e) => sum + e.amount, 0);
  const totalRevenue = creator.revenueEntries.reduce((sum, e) => sum + e.amount, 0);
  const activeDeals = creator.brandDeals.filter(d => d.status === "ACTIVE").length;

  const ttkByCategory = creator.ttk.reduce((acc, ttk) => {
    if (!acc[ttk.category]) acc[ttk.category] = [];
    acc[ttk.category].push(ttk);
    return acc;
  }, {} as Record<string, typeof creator.ttk>);

  const statusVariant = (s: string) => {
    if (s === "POSTED") return "success";
    if (s === "SCHEDULED") return "default";
    if (s === "ACTIVE") return "success";
    if (s === "COMPLETED") return "secondary";
    if (s === "DRAFT") return "secondary";
    return "secondary";
  };

  return (
    <div>
      <TopBar title={creator.name} subtitle={creator.handle ?? ""} />
      <div className="p-6 space-y-6">
        {/* Profile header */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
              {creator.name.charAt(0)}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-xl font-bold text-gray-900">{creator.name}</h2>
                <Badge variant={creator.isActive ? "success" : "secondary"}>
                  {creator.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              {creator.handle && <p className="text-gray-500 text-sm mb-2">{creator.handle}</p>}
              {creator.bio && <p className="text-gray-600 text-sm mb-3">{creator.bio}</p>}
              <div className="flex flex-wrap gap-2 mb-3">
                {platforms.map((p) => (
                  <span key={p} className="text-xs bg-violet-50 text-violet-700 px-2.5 py-1 rounded-full font-medium">
                    {PLATFORM_LABELS[p]}
                  </span>
                ))}
              </div>
              <div className="flex gap-4 text-sm text-gray-500">
                {creator.email && <span>{creator.email}</span>}
                <span>Joined {formatDate(creator.joinDate)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              {role !== "CREATOR" && (
                <>
                  <Link href={`/ttk?creatorId=${creator.id}`} className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg transition-colors">View TTK</Link>
                  <Link href={`/creators/${creator.id}/edit`} className="text-sm bg-violet-600 hover:bg-violet-700 text-white px-3 py-1.5 rounded-lg transition-colors">Edit</Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="This Month" value={formatCurrency(monthRevenue)} icon={DollarSign} iconColor="text-green-600" iconBg="bg-green-50" />
          <StatCard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={TrendingUp} iconColor="text-violet-600" iconBg="bg-violet-50" />
          <StatCard title="Content Posts" value={String(creator.contentPosts.length)} icon={FileText} iconColor="text-blue-600" iconBg="bg-blue-50" />
          <StatCard title="Active Deals" value={String(activeDeals)} icon={Handshake} iconColor="text-orange-600" iconBg="bg-orange-50" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Content */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Content</CardTitle>
              <Link href={`/content?creatorId=${creator.id}`} className="text-xs text-violet-600 hover:underline">View all</Link>
            </CardHeader>
            <CardContent className="p-0">
              {creator.contentPosts.length === 0 ? (
                <p className="px-6 py-4 text-sm text-gray-500">No posts yet</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {creator.contentPosts.map((post) => (
                    <div key={post.id} className="flex items-center gap-3 px-6 py-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{post.title}</p>
                        <p className="text-xs text-gray-500">{PLATFORM_LABELS[post.platform]}{post.scheduledAt ? ` · ${formatShortDate(post.scheduledAt)}` : ""}</p>
                      </div>
                      <Badge variant={statusVariant(post.status) as any}>{post.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Revenue */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Revenue</CardTitle>
              <Link href={`/revenue?creatorId=${creator.id}`} className="text-xs text-violet-600 hover:underline">View all</Link>
            </CardHeader>
            <CardContent className="p-0">
              {creator.revenueEntries.length === 0 ? (
                <p className="px-6 py-4 text-sm text-gray-500">No revenue logged</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {creator.revenueEntries.slice(0, 5).map((entry) => (
                    <div key={entry.id} className="flex items-center gap-3 px-6 py-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{entry.category}</p>
                        <p className="text-xs text-gray-500">{PLATFORM_LABELS[entry.platform]} · {formatShortDate(entry.date)}</p>
                      </div>
                      <span className="text-sm font-semibold text-green-700">{formatCurrency(entry.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* TTK Section (team only) */}
        {role !== "CREATOR" && Object.keys(ttkByCategory).length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Things To Know (TTK)</CardTitle>
              <Link href={`/ttk?creatorId=${creator.id}`} className="text-xs text-violet-600 hover:underline">Manage TTK</Link>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(ttkByCategory).map(([category, entries]) => (
                  <div key={category}>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{category}</p>
                    <div className="space-y-2">
                      {entries.map((ttk) => (
                        <div key={ttk.id} className="bg-gray-50 rounded-lg p-3">
                          <p className="text-sm font-medium text-gray-800 mb-1">{ttk.title}</p>
                          <p className="text-xs text-gray-600 leading-relaxed">{ttk.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Brand Deals */}
        {creator.brandDeals.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Brand Deals</CardTitle>
              <Link href={`/deals?creatorId=${creator.id}`} className="text-xs text-violet-600 hover:underline">View all</Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {creator.brandDeals.map((deal) => (
                  <div key={deal.id} className="flex items-center gap-3 px-6 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{deal.brand}</p>
                      <p className="text-xs text-gray-500">{deal.campaignName}{deal.platform ? ` · ${PLATFORM_LABELS[deal.platform]}` : ""}</p>
                    </div>
                    <div className="text-right">
                      {deal.dealValue && <p className="text-sm font-semibold text-gray-900">{formatCurrency(deal.dealValue)}</p>}
                      <Badge variant={statusVariant(deal.status) as any}>{deal.status}</Badge>
                    </div>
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
