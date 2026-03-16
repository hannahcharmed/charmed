import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PLATFORM_LABELS, formatShortDate } from "@/lib/utils";
import { Calendar, Plus } from "lucide-react";
import Link from "next/link";
import { ContentActions } from "@/components/content/ContentActions";

interface SearchParams {
  searchParams: { creatorId?: string; platform?: string; status?: string };
}

export default async function ContentPage({ searchParams }: SearchParams) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const userCreatorId = (session?.user as any)?.creatorId;
  const isCreator = role === "CREATOR";

  const where: any = {};
  if (isCreator && userCreatorId) where.creatorId = userCreatorId;
  else if (searchParams.creatorId) where.creatorId = searchParams.creatorId;
  if (searchParams.platform) where.platform = searchParams.platform;
  if (searchParams.status) where.status = searchParams.status;

  const posts = await prisma.contentPost.findMany({
    where,
    include: { creator: true, author: true },
    orderBy: [{ scheduledAt: "asc" }, { createdAt: "desc" }],
  });

  const creators = isCreator ? [] : await prisma.creator.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });

  const grouped = posts.reduce((acc, post) => {
    const status = post.status;
    if (!acc[status]) acc[status] = [];
    acc[status].push(post);
    return acc;
  }, {} as Record<string, typeof posts>);

  const statusOrder = ["SCHEDULED", "DRAFT", "POSTED", "CANCELLED"];
  const statusVariant = (s: string) => {
    if (s === "POSTED") return "success";
    if (s === "SCHEDULED") return "default";
    if (s === "DRAFT") return "secondary";
    return "danger";
  };

  const platforms = ["TIKTOK", "INSTAGRAM", "SNAPCHAT", "PASSES", "FANFIX", "OTHER"];
  const platformLabels: Record<string, string> = { TIKTOK: "TikTok", INSTAGRAM: "Instagram", SNAPCHAT: "Snapchat", PASSES: "Passes", FANFIX: "FanFix", OTHER: "Other" };

  return (
    <div>
      <TopBar title="Content Calendar" subtitle="Plan, schedule, and track content across all platforms" />
      <div className="p-6 space-y-6">
        {/* Filters */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex gap-3 flex-wrap">
            {!isCreator && creators.length > 0 && (
              <form method="get" className="contents">
                <select name="creatorId" defaultValue={searchParams.creatorId ?? ""} onChange={(e) => { const form = e.target.form; if (form) form.submit(); }} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                  <option value="">All Creators</option>
                  {creators.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select name="platform" defaultValue={searchParams.platform ?? ""} onChange={(e) => { const form = e.target.form; if (form) form.submit(); }} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                  <option value="">All Platforms</option>
                  {platforms.map(p => <option key={p} value={p}>{platformLabels[p]}</option>)}
                </select>
                <select name="status" defaultValue={searchParams.status ?? ""} onChange={(e) => { const form = e.target.form; if (form) form.submit(); }} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                  <option value="">All Status</option>
                  {["DRAFT", "SCHEDULED", "POSTED", "CANCELLED"].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </form>
            )}
          </div>
          {!isCreator && (
            <ContentActions creators={creators} />
          )}
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-16">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No content posts found</p>
          </div>
        ) : (
          <div className="space-y-6">
            {statusOrder.map((status) => {
              const statusPosts = grouped[status] ?? [];
              if (statusPosts.length === 0) return null;
              return (
                <Card key={status}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <CardTitle>{status === "SCHEDULED" ? "Upcoming" : status === "DRAFT" ? "Drafts" : status === "POSTED" ? "Posted" : "Cancelled"}</CardTitle>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{statusPosts.length}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-gray-100">
                      {statusPosts.map((post) => (
                        <div key={post.id} className="flex items-center gap-4 px-6 py-3 hover:bg-gray-50">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-lg flex-shrink-0">
                            {post.platform === "TIKTOK" ? "🎵" : post.platform === "INSTAGRAM" ? "📸" : post.platform === "SNAPCHAT" ? "👻" : "💜"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">{post.title}</p>
                            <p className="text-xs text-gray-500">
                              {!isCreator && `${post.creator.name} · `}
                              {platformLabels[post.platform]} · {post.contentType}
                              {post.scheduledAt ? ` · ${formatShortDate(post.scheduledAt)}` : ""}
                            </p>
                            {post.caption && <p className="text-xs text-gray-400 mt-0.5 truncate">{post.caption}</p>}
                          </div>
                          {post.views != null && (
                            <div className="text-right text-xs text-gray-500">
                              <p>{post.views.toLocaleString()} views</p>
                              {post.likes != null && <p>{post.likes.toLocaleString()} likes</p>}
                            </div>
                          )}
                          <Badge variant={statusVariant(post.status) as any}>{post.status}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
