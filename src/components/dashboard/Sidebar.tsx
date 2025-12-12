"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Video, Calendar, Clock, Users, Settings, LogOut } from "lucide-react";
import { useAuthActions } from "@convex-dev/auth/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const sidebarLinks = [
  { icon: Home, label: "Home", href: "/" },
  { icon: Video, label: "New Meeting", href: "/meeting/new" },
  { icon: Calendar, label: "Upcoming", href: "/upcoming" },
  { icon: Clock, label: "Previous", href: "/previous" },
  { icon: Users, label: "Personal Room", href: "/personal-room" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { signOut } = useAuthActions();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
            <Video className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-white">SMeet</span>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {sidebarLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                isActive
                  ? "bg-purple-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              )}
            >
              <link.icon className="w-5 h-5" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-2">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </Link>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800"
          onClick={() => signOut()}
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </Button>
      </div>
    </aside>
  );
}
