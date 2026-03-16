import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Handshake, DollarSign, Clock, CheckCircle } from "lucide-react";
import { formatCurrency, formatDate, PLATFORM_LABELS } from "@/lib/utils";
import { AddDealButton } from "@/components/deals/AddDealButton";

interface SearchParams {
  searchParams: { creatorId?: string; status?: string };
}

export default async function DealsPage({ searchParams }: SearchParams) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const userCreatorId = (session?.user as any)?.creatorId;
  const isCreator = role === "CREATOR";

  const where: any = {};
  if (isCreator && userCreatorId) where.creatorId = userCreatorId;
  else if (searchParams.creatorId) where.creatorId = searchParams.creatorId;
  if (searchParams.status) where.status = searchParams.status;

  const deals = await prisma.brandDeal.findMany({
    where,
    include: { creator: true, managedBy: true },
    orderBy: { createdAt: "desc" },
  });

  const creators = isCreator ? [] : await prisma.creator.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });

  const totalValue = deals.reduce((sum, d) => sum + (d.dealValue ?? 0), 0);
  const totalPaid = deals.reduce((sum, d) => sum + d.paidAmount, 0);
  const activeDeals = deals.filter(d => d.status === "ACTIVE").length;
  const completedDeals = deals.filter(d => d.status === "COMPLETED").length;

  const statusVariant = (s: string) => {
    if (s === "ACTIVE") return "success";
    if (s === "COMPLETED") return "secondary";
    if (s === "NEGOTIATING") return "warning";
    if (s === "PROSPECTING") return "default";
    if (s === "CANCELLED") return "danger";
    return "secondary";
  };

  return (
    <div>
      <TopBar title="Brand Deals" subtitle="Manage brand partnerships and campaigns" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Value" value={formatCurrency(totalValue)} icon={DollarSign} iconColor="text-green-600" iconBg="bg-green-50" />
          <StatCard title="Collected" value={formatCurrency(totalPaid)} icon={CheckCircle} iconColor="text-violet-600" iconBg="bg-violet-50" />
          <StatCard title="Active" value={String(activeDeals)} icon={Clock} iconColor="text-blue-600" iconBg="bg-blue-50" />
          <StatCard title="Completed" value={String(completedDeals)} icon={Handshake} iconColor="text-orange-600" iconBg="bg-orange-50" />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">{deals.length} deals</span>
          {!isCreator && <AddDealButton creators={creators} />}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {deals.length === 0 ? (
            <div className="col-span-3 text-center py-16">
              <Handshake className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No brand deals yet</p>
            </div>
          ) : deals.map((deal) => (
            <div key={deal.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{deal.brand}</p>
                  {deal.campaignName && <p className="text-sm text-gray-500">{deal.campaignName}</p>}
                </div>
                <Badge variant={statusVariant(deal.status) as any}>{deal.status}</Badge>
              </div>
              <div className="space-y-1.5 text-sm text-gray-600 mb-4">
                <p>Creator: <span className="text-gray-900 font-medium">{deal.creator.name}</span></p>
                {deal.platform && <p>Platform: <span className="text-gray-900">{PLATFORM_LABELS[deal.platform]}</span></p>}
                {deal.dealValue && (
                  <p>Value: <span className="text-gray-900 font-medium">{formatCurrency(deal.dealValue)}</span>
                    {deal.paidAmount > 0 && <span className="text-green-600"> ({formatCurrency(deal.paidAmount)} paid)</span>}
                  </p>
                )}
                {deal.startDate && <p>Start: <span className="text-gray-900">{formatDate(deal.startDate)}</span></p>}
                {deal.endDate && <p>End: <span className="text-gray-900">{formatDate(deal.endDate)}</span></p>}
              </div>
              {deal.deliverables && (
                <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
                  <span className="font-medium text-gray-700">Deliverables: </span>{deal.deliverables}
                </div>
              )}
              {deal.managedBy && (
                <p className="text-xs text-gray-400 mt-3">Managed by {deal.managedBy.name}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
