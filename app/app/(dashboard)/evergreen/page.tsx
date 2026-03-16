import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { Badge } from "@/components/ui/badge";
import { PLATFORM_LABELS } from "@/lib/utils";
import { Star, Plus } from "lucide-react";
import { AddEvergreenButton } from "@/components/evergreen/AddEvergreenButton";

interface SearchParams {
  searchParams: { creatorId?: string; platform?: string };
}

export default async function EvergreenPage({ searchParams }: SearchParams) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const userCreatorId = (session?.user as any)?.creatorId;
  const isCreator = role === "CREATOR";

  const where: any = { isActive: true };
  if (isCreator && userCreatorId) where.creatorId = userCreatorId;
  else if (searchParams.creatorId) where.creatorId = searchParams.creatorId;
  if (searchParams.platform) where.platform = searchParams.platform;

  const items = await prisma.evergreenContent.findMany({
    where,
    include: { creator: true },
    orderBy: { createdAt: "desc" },
  });

  const creators = isCreator ? [] : await prisma.creator.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
  const platforms = ["TIKTOK", "INSTAGRAM", "SNAPCHAT", "PASSES", "FANFIX", "OTHER"];
  const platformLabels: Record<string, string> = { TIKTOK: "TikTok", INSTAGRAM: "Instagram", SNAPCHAT: "Snapchat", PASSES: "Passes", FANFIX: "FanFix", OTHER: "Other" };

  return (
    <div>
      <TopBar title="Evergreen Library" subtitle="Reusable content ideas and proven performing posts" />
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex gap-3 flex-wrap">
            {!isCreator && creators.length > 0 && (
              <form method="get" className="contents">
                <select name="creatorId" defaultValue={searchParams.creatorId ?? ""} onChange={(e) => { e.target.form?.submit(); }} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                  <option value="">All Creators</option>
                  {creators.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select name="platform" defaultValue={searchParams.platform ?? ""} onChange={(e) => { e.target.form?.submit(); }} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                  <option value="">All Platforms</option>
                  {platforms.map(p => <option key={p} value={p}>{platformLabels[p]}</option>)}
                </select>
              </form>
            )}
          </div>
          <AddEvergreenButton creators={creators} />
        </div>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No evergreen content yet</p>
            <p className="text-sm text-gray-400 mt-1">Add proven content ideas to reuse and repurpose</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.map((item) => {
              const tags = JSON.parse(item.tags) as string[];
              const metrics = item.metrics ? JSON.parse(item.metrics) : null;
              return (
                <div key={item.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:border-violet-300 hover:shadow-sm transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 mb-0.5">{item.title}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{platformLabels[item.platform]}</span>
                        <span className="text-xs text-gray-400">{item.contentType}</span>
                      </div>
                    </div>
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 flex-shrink-0 mt-0.5" />
                  </div>
                  {item.description && <p className="text-sm text-gray-600 mb-3">{item.description}</p>}
                  {metrics && (
                    <div className="grid grid-cols-3 gap-2 mb-3 bg-gray-50 rounded-lg p-3">
                      {metrics.avg_views && <div className="text-center"><p className="text-sm font-bold text-gray-900">{(metrics.avg_views / 1000).toFixed(0)}K</p><p className="text-xs text-gray-400">Views</p></div>}
                      {metrics.avg_likes && <div className="text-center"><p className="text-sm font-bold text-gray-900">{(metrics.avg_likes / 1000).toFixed(0)}K</p><p className="text-xs text-gray-400">Likes</p></div>}
                      {metrics.engagement_rate && <div className="text-center"><p className="text-sm font-bold text-gray-900">{metrics.engagement_rate}%</p><p className="text-xs text-gray-400">Eng.</p></div>}
                    </div>
                  )}
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {tags.map((tag: string) => (
                        <span key={tag} className="text-xs bg-violet-50 text-violet-600 px-2 py-0.5 rounded-full">#{tag}</span>
                      ))}
                    </div>
                  )}
                  {!isCreator && <p className="text-xs text-gray-400 mt-3">{item.creator.name}</p>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
