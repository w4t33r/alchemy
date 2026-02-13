"use client";

import {
  Archive,
  Bell,
  Headset,
  LayoutDashboard,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CURRENT_USER } from "@/lib/users";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Closed Tickets", href: "/tickets", icon: Archive },
  { label: "Assigned to Me", href: "/assigned", icon: UserCheck },
];

export function TopNavbar() {
  const pathname = usePathname();

  return (
    <header className="flex h-14 items-center border-b bg-background px-3 gap-3 md:px-6 md:gap-6">
      <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Headset className="h-4 w-4" />
        </div>
        <span className="hidden sm:inline">SupportDesk</span>
      </Link>

      <nav className="flex items-center gap-1 ml-2 md:ml-4">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              pathname === link.href || pathname.startsWith(`${link.href}/`)
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/50",
            )}
          >
            <link.icon className="h-4 w-4" />
            <span className="hidden md:inline">{link.label}</span>
          </Link>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-3">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Bell className="h-4 w-4" />
        </Button>
        <Avatar className="h-8 w-8">
          <AvatarFallback className="text-xs bg-primary text-primary-foreground">
            {CURRENT_USER.avatar}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
