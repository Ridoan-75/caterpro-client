"use client";

import Link from "next/link";
import { LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/use-logout";
import { initials } from "@/lib/format";
import type { Role } from "@/types";

interface Props {
  user: { name: string; email: string; image?: string | null; role?: string | null };
}

const ROLE_LABEL: Record<Role, string> = { customer: "Customer", manager: "Catering Manager", admin: "Administrator" };

export function UserMenu({ user }: Props) {
  const { logout, pending } = useLogout();
  const role = (user.role as Role) ?? "customer";

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger className="rounded-full outline-none ring-offset-2 ring-offset-cream transition hover:ring-2 hover:ring-saffron focus-visible:ring-2 focus-visible:ring-ember" aria-label="Open account menu">
        <Avatar className="size-10 border border-line">
          <AvatarImage src={user.image ?? undefined} alt={user.name} referrerPolicy="no-referrer" />
          <AvatarFallback className="bg-ember-soft font-semibold text-ember">{initials(user.name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="w-64 rounded-2xl p-2">
        <DropdownMenuLabel className="px-2 py-2">
          <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
          <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
          <span className="mt-2 inline-flex rounded-full bg-saffron-soft px-2 py-0.5 text-[0.68rem] font-semibold uppercase tracking-wider text-[#7a4b0c]">
            {ROLE_LABEL[role]}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild className="rounded-lg">
            <Link href={`/dashboard/${role}`}>
              <LayoutDashboard /> Dashboard
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="rounded-lg">
            <Link href={role === "admin" ? "/dashboard/admin" : `/dashboard/${role}/profile`}>
              <UserRound /> My profile
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={logout} disabled={pending} className="rounded-lg text-destructive focus:text-destructive">
          <LogOut /> {pending ? "Signing out..." : "Log out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
