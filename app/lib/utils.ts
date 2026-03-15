import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function formatShortDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

export const PLATFORM_LABELS: Record<string, string> = {
  TIKTOK: "TikTok",
  INSTAGRAM: "Instagram",
  SNAPCHAT: "Snapchat",
  PASSES: "Passes",
  FANFIX: "FanFix",
  OTHER: "Other",
};

export const PLATFORM_COLORS: Record<string, string> = {
  TIKTOK: "#000000",
  INSTAGRAM: "#E1306C",
  SNAPCHAT: "#FFFC00",
  PASSES: "#7C3AED",
  FANFIX: "#F97316",
  OTHER: "#6B7280",
};

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin",
  ACCOUNT_MANAGER: "Account Manager",
  CHAT_LEAD: "Chat Lead",
  CHATTER: "Chatter",
  CREATOR: "Creator",
};

export const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  SCHEDULED: "bg-blue-100 text-blue-700",
  POSTED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
  PROSPECTING: "bg-purple-100 text-purple-700",
  NEGOTIATING: "bg-yellow-100 text-yellow-700",
  ACTIVE: "bg-green-100 text-green-700",
  COMPLETED: "bg-blue-100 text-blue-700",
};
