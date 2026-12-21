"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, LogOut, Menu } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/layout/logo";
import { UserMenu } from "@/components/layout/user-menu";
import { AssistantWidget } from "@/components/assistant/assistant-widget";
import { useLogout } from "@/hooks/use-logout";
import { useSession } from "@/lib/auth-client";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";
import { NAV, ROLE_TITLE } from "./nav-config";
import { NotificationBell } from "./notification-bell";

interface ShellUser {
  name: string;
  email: string;
  image?: string | null;
  role: Role;
}

function SidebarNav({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1" aria-label="Dashboard">
      {NAV[role].map((item) => {
        const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.9rem] font-medium transition",
              active ? "bg-saffron text-ink" : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            )}
            aria-current={active ? "page" : undefined}
          >
            <item.icon className={cn("size-[18px]", active ? "text-ink" : "text-sidebar-foreground/60 group-hover:text-saffron")} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({ user, onNavigate }: { user: ShellUser; onNavigate?: () => void }) {
  const { logout, pending } = useLogout();
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-6 pt-6">
        <Logo light href="/" />
      </div>
      <div className="mx-4 mb-5 flex items-center gap-3 rounded-2xl bg-white/[0.06] p-3">
        <Avatar className="size-10 border border-white/15">
          <AvatarImage src={user.image ?? undefined} alt={user.name} referrerPolicy="no-referrer" />
          <AvatarFallback className="bg-saffron font-semibold text-ink">{initials(user.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-cream">{user.name}</p>
          <p className="text-xs text-saffron">{ROLE_TITLE[user.role]}</p>
        </div>
      </div>
      <div className="scrollbar-thin flex-1 overflow-y-auto px-3">
        <p className="mb-2 px-3 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-sidebar-foreground/50">Menu</p>
        <SidebarNav role={user.role} onNavigate={onNavigate} />
      </div>
      <div className="space-y-1 border-t border-sidebar-border p-3">
        <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition hover:bg-sidebar-accent hover:text-cream">
          <ArrowUpRight className="size-[18px] text-sidebar-foreground/60" /> Back to website
        </Link>
        <button
          type="button"
          onClick={logout}
          disabled={pending}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#f3b9a6] transition hover:bg-sidebar-accent disabled:opacity-60"
        >
          <LogOut className="size-[18px]" /> {pending ? "Signing out..." : "Log out"}
        </button>
      </div>
    </div>
  );
}

export function DashboardShell({ initialUser, children }: { initialUser: ShellUser; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { data } = useSession();
  // Keep the header in sync after profile edits while using the server value for the first paint.
  const user: ShellUser = data?.user ? { name: data.user.name, email: data.user.email, image: data.user.image, role: (data.user.role as Role) ?? initialUser.role } : initialUser;

  return (
    <div className="flex min-h-dvh bg-cream">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[270px] bg-sidebar lg:block">
        <SidebarBody user={user} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-cream/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open dashboard menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] border-0 bg-sidebar p-0 text-sidebar-foreground [&>button]:text-cream">
                <SheetHeader className="sr-only">
                  <SheetTitle>Dashboard menu</SheetTitle>
                </SheetHeader>
                <SidebarBody user={user} onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <div className="hidden sm:block">
              <p className="text-xs text-cocoa">{ROLE_TITLE[user.role]} dashboard</p>
              <p className="font-display text-lg leading-tight text-ink">Hello, {user.name.split(" ")[0]}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <NotificationBell />
            <UserMenu user={user} />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
      {user.role === "customer" && <AssistantWidget />}
    </div>
  );
}
