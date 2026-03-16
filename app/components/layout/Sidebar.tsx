"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Calendar,
  DollarSign,
  MessageSquare,
  Handshake,
  BarChart3,
  BookOpen,
  Star,
  LogOut,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const teamNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/creators", label: "Creators", icon: Users },
  { href: "/content", label: "Content Calendar", icon: Calendar },
  { href: "/revenue", label: "Revenue", icon: DollarSign },
  { href: "/messaging", label: "Messaging", icon: MessageSquare },
  { href: "/deals", label: "Brand Deals", icon: Handshake },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/ttk", label: "TTK", icon: BookOpen },
  { href: "/evergreen", label: "Evergreen Library", icon: Star },
];

const creatorNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/content", label: "My Content", icon: Calendar },
  { href: "/revenue", label: "My Revenue", icon: DollarSign },
  { href: "/analytics", label: "My Analytics", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session?.user as any)?.role;
  const isCreator = role === "CREATOR";
  const navItems = isCreator ? creatorNav : teamNav;

  return (
    <div className="flex flex-col h-full bg-gray-950 text-white w-64 fixed left-0 top-0 bottom-0 z-40">
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 py-5 border-b border-white/10">
        <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div>
          <span className="font-bold text-white text-lg">Charmed</span>
          <span className="text-violet-400 text-xs block -mt-1">Collective</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                  active
                    ? "bg-violet-600 text-white"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
                {active && <ChevronRight className="w-3 h-3 ml-auto" />}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* User section */}
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-violet-700 rounded-full flex items-center justify-center text-xs font-bold">
            {session?.user?.name?.charAt(0) ?? "?"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{session?.user?.name}</p>
            <p className="text-xs text-gray-500 truncate capitalize">{role?.toLowerCase().replace("_", " ")}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}
