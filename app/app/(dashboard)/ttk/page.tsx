import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Plus } from "lucide-react";
import { AddTTKButton } from "@/components/ttk/AddTTKButton";

interface SearchParams {
  searchParams: { creatorId?: string };
}

export default async function TTKPage({ searchParams }: SearchParams) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (role === "CREATOR") redirect("/dashboard");

  const where: any = {};
  if (searchParams.creatorId) where.creatorId = searchParams.creatorId;

  const entries = await prisma.creatorTTK.findMany({
    where,
    include: { creator: true },
    orderBy: [{ category: "asc" }, { createdAt: "asc" }],
  });

  const creators = await prisma.creator.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });

  const byCreator = entries.reduce((acc, ttk) => {
    const key = ttk.creatorId;
    if (!acc[key]) acc[key] = { creator: ttk.creator, entries: [] };
    acc[key].entries.push(ttk);
    return acc;
  }, {} as Record<string, { creator: any; entries: typeof entries }>);

  return (
    <div>
      <TopBar title="TTK — Things To Know" subtitle="Creator knowledge base for consistent team communication" />
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            <form method="get">
              <select name="creatorId" defaultValue={searchParams.creatorId ?? ""} onChange={(e) => { e.target.form?.submit(); }} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                <option value="">All Creators</option>
                {creators.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </form>
          </div>
          <AddTTKButton creators={creators} />
        </div>

        {Object.keys(byCreator).length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No TTK entries yet</p>
            <p className="text-sm text-gray-400 mt-1">Add creator knowledge to ensure consistent communication</p>
          </div>
        ) : (
          Object.values(byCreator).map(({ creator, entries: creatorEntries }) => {
            const byCategory = creatorEntries.reduce((acc, e) => {
              if (!acc[e.category]) acc[e.category] = [];
              acc[e.category].push(e);
              return acc;
            }, {} as Record<string, typeof creatorEntries>);

            return (
              <div key={creator.id}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-violet-100 rounded-full flex items-center justify-center text-sm font-bold text-violet-700">
                    {creator.name.charAt(0)}
                  </div>
                  <h2 className="text-base font-semibold text-gray-900">{creator.name}</h2>
                  <span className="text-xs text-gray-400">{creatorEntries.length} entries</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
                  {Object.entries(byCategory).map(([category, items]) => (
                    <Card key={category}>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">{category}</CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="divide-y divide-gray-100">
                          {items.map((ttk) => (
                            <div key={ttk.id} className="px-6 py-3">
                              <p className="text-sm font-medium text-gray-800 mb-1">{ttk.title}</p>
                              <p className="text-xs text-gray-600 leading-relaxed">{ttk.content}</p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
