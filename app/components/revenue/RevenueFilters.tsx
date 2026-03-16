"use client";
import { useRouter, usePathname } from "next/navigation";

interface Creator { id: string; name: string; }

interface Props {
  creators: Creator[];
  selectedCreatorId?: string;
  selectedPlatform?: string;
  currentMonth: string;
}

const PLATFORMS = ["TIKTOK", "INSTAGRAM", "SNAPCHAT", "PASSES", "FANFIX", "OTHER"];
const PLATFORM_LABELS: Record<string, string> = {
  TIKTOK: "TikTok", INSTAGRAM: "Instagram", SNAPCHAT: "Snapchat",
  PASSES: "Passes", FANFIX: "FanFix", OTHER: "Other",
};

export function RevenueFilters({ creators, selectedCreatorId, selectedPlatform, currentMonth }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  function update(key: string, value: string) {
    const params = new URLSearchParams(window.location.search);
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex gap-3 flex-wrap">
      <input
        type="month"
        value={currentMonth}
        onChange={(e) => update("month", e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
      />
      {creators.length > 0 && (
        <select
          value={selectedCreatorId ?? ""}
          onChange={(e) => update("creatorId", e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <option value="">All Creators</option>
          {creators.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      )}
      <select
        value={selectedPlatform ?? ""}
        onChange={(e) => update("platform", e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
      >
        <option value="">All Platforms</option>
        {PLATFORMS.map((p) => (
          <option key={p} value={p}>{PLATFORM_LABELS[p]}</option>
        ))}
      </select>
    </div>
  );
}
