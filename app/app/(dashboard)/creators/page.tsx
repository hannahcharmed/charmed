import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { Badge } from "@/components/ui/badge";
import { PLATFORM_LABELS, formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import { Plus, Users } from "lucide-react";

export default async function CreatorsPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (role === "CREATOR") redirect("/dashboard");

  const creators = await prisma.creator.findMany({
    include: {
      _count: { select: { contentPosts: true, brandDeals: true } },
      revenueEntries: {
        where: {
          date: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      },
    },
    orderBy: { joinDate: "desc" },
  });

  return (
    <div>
      <TopBar title="Creators" subtitle={`${creators.length} creators`} />
      <div className="p-6">
        {/* Header actions */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            <span className="text-sm text-gray-500">{creators.filter(c => c.isActive).length} active</span>
          </div>
          <Link
            href="/creators/new"
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Creator
          </Link>
        </div>

        {/* Creators grid */}
        {creators.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No creators yet</p>
            <Link href="/creators/new" className="text-violet-600 text-sm hover:underline mt-1 inline-block">Add your first creator</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {creators.map((creator) => {
              const platforms = JSON.parse(creator.platforms) as string[];
              const monthRevenue = creator.revenueEntries.reduce((sum, e) => sum + e.amount, 0);
              return (
                <Link
                  key={creator.id}
                  href={`/creators/${creator.id}`}
                  className="bg-white rounded-xl border border-gray-200 p-5 hover:border-violet-300 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {creator.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 group-hover:text-violet-700 transition-colors">{creator.name}</p>
                        <p className="text-sm text-gray-500">{creator.handle}</p>
                      </div>
                    </div>
                    <Badge variant={creator.isActive ? "success" : "secondary"}>
                      {creator.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {platforms.map((p) => (
                      <span key={p} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {PLATFORM_LABELS[p]}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-100">
                    <div className="text-center">
                      <p className="text-base font-bold text-gray-900">{formatCurrency(monthRevenue)}</p>
                      <p className="text-xs text-gray-400">This month</p>
                    </div>
                    <div className="text-center">
                      <p className="text-base font-bold text-gray-900">{creator._count.contentPosts}</p>
                      <p className="text-xs text-gray-400">Posts</p>
                    </div>
                    <div className="text-center">
                      <p className="text-base font-bold text-gray-900">{creator._count.brandDeals}</p>
                      <p className="text-xs text-gray-400">Deals</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
