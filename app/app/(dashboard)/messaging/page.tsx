import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, DollarSign, Send, TrendingUp } from "lucide-react";
import { formatCurrency, formatShortDate, PLATFORM_LABELS } from "@/lib/utils";
import { AddMessageButton } from "@/components/messaging/AddMessageButton";

interface SearchParams {
  searchParams: { creatorId?: string };
}

export default async function MessagingPage({ searchParams }: SearchParams) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const userCreatorId = (session?.user as any)?.creatorId;
  const isCreator = role === "CREATOR";

  const where: any = {};
  if (isCreator && userCreatorId) where.creatorId = userCreatorId;
  else if (searchParams.creatorId) where.creatorId = searchParams.creatorId;

  const logs = await prisma.messagingLog.findMany({
    where,
    include: { creator: true, chatter: true },
    orderBy: { sentAt: "desc" },
  });

  const creators = isCreator ? [] : await prisma.creator.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
  const chatters = await prisma.user.findMany({ where: { role: { in: ["CHATTER", "CHAT_LEAD"] } } });

  const totalRevenue = logs.reduce((sum, l) => sum + l.revenue, 0);
  const massMessages = logs.filter(l => l.messageType === "MASS_MESSAGE").length;
  const ppvOffers = logs.filter(l => l.messageType === "PPV_OFFER").length;
  const ppvRevenue = logs.filter(l => l.messageType === "PPV_OFFER").reduce((sum, l) => sum + l.revenue, 0);

  const msgTypeLabel: Record<string, string> = {
    MASS_MESSAGE: "Mass Message",
    PPV_OFFER: "PPV Offer",
    PERSONAL_REPLY: "Personal Reply",
    PROMO: "Promo",
  };

  const msgVariant = (type: string) => {
    if (type === "PPV_OFFER") return "warning";
    if (type === "MASS_MESSAGE") return "default";
    if (type === "PROMO") return "success";
    return "secondary";
  };

  return (
    <div>
      <TopBar title="Messaging" subtitle="Track messaging campaigns and revenue" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={DollarSign} iconColor="text-green-600" iconBg="bg-green-50" />
          <StatCard title="PPV Revenue" value={formatCurrency(ppvRevenue)} icon={TrendingUp} iconColor="text-violet-600" iconBg="bg-violet-50" />
          <StatCard title="Mass Messages" value={String(massMessages)} icon={Send} iconColor="text-blue-600" iconBg="bg-blue-50" />
          <StatCard title="PPV Offers" value={String(ppvOffers)} icon={MessageSquare} iconColor="text-orange-600" iconBg="bg-orange-50" />
        </div>

        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-500">{logs.length} messaging logs</h3>
          {(role === "CHATTER" || role === "CHAT_LEAD" || role === "ADMIN" || role === "ACCOUNT_MANAGER") && (
            <AddMessageButton creators={creators} chatters={chatters} currentUserId={(session?.user as any)?.id} />
          )}
        </div>

        <Card>
          <CardContent className="p-0">
            {logs.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No messaging logs yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {logs.map((log) => (
                  <div key={log.id} className="flex items-center gap-4 px-6 py-3 hover:bg-gray-50">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <Badge variant={msgVariant(log.messageType) as any}>{msgTypeLabel[log.messageType]}</Badge>
                        <span className="text-xs text-gray-400">{PLATFORM_LABELS[log.platform]}</span>
                      </div>
                      <p className="text-sm text-gray-900">{log.subject || "(no subject)"}</p>
                      <p className="text-xs text-gray-500">
                        {log.creator.name}
                        {log.chatter ? ` · by ${log.chatter.name}` : ""}
                        {" · "}{formatShortDate(log.sentAt)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-green-700">{formatCurrency(log.revenue)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
