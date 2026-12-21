"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, LayoutDashboard, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { useLogout } from "@/hooks/use-logout";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { UserMenu } from "./user-menu";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const { logout } = useLogout();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const user = session?.user;
  const dashboardHref = `/dashboard/${user?.role ?? "customer"}`;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-[background-color,box-shadow,border-color] duration-300",
        scrolled ? "border-b border-line bg-cream/90 shadow-[0_6px_24px_-18px_rgba(30,25,21,0.35)] backdrop-blur-md" : "border-b border-transparent bg-cream",
      )}
    >
      <nav className="container-x flex h-[4.5rem] items-center justify-between gap-6">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-[0.92rem] font-medium transition-colors",
                    active ? "text-ink" : "text-cocoa hover:text-ink",
                  )}
                >
                  {link.label}
                  {active && <span className="absolute inset-x-0 -bottom-0.5 mx-auto h-1 w-1 rounded-full bg-ember" />}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {isPending ? (
            <Skeleton className="h-10 w-28 rounded-full" />
          ) : user ? (
            <>
              <Button asChild variant="outline" className="hidden sm:inline-flex">
                <Link href={dashboardHref}>
                  <LayoutDashboard /> Dashboard
                </Link>
              </Button>
              <UserMenu user={user} />
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="ghost">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm border-l-line bg-cream p-0">
              <SheetHeader className="border-b border-line px-6 py-5">
                <SheetTitle asChild>
                  <div>
                    <Logo />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6">
                <ul className="space-y-1">
                  {NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-3 py-3 font-display text-xl",
                          isActive(pathname, link.href) ? "bg-ember-soft text-ember" : "text-ink hover:bg-muted",
                        )}
                      >
                        {link.label}
                        <ArrowUpRight className="size-4 opacity-50" />
                      </Link>
                    </li>
                  ))}
                  {user && (
                    <li>
                      <Link
                        href={dashboardHref}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-3 font-display text-xl text-ink hover:bg-muted"
                      >
                        Dashboard
                        <LayoutDashboard className="size-4 opacity-50" />
                      </Link>
                    </li>
                  )}
                </ul>
                <div className="mt-8 space-y-3">
                  {user ? (
                    <Button
                      variant="destructive-outline"
                      className="w-full"
                      onClick={() => {
                        setOpen(false);
                        logout();
                      }}
                    >
                      <LogOut /> Log out
                    </Button>
                  ) : (
                    <>
                      <Button asChild className="w-full" onClick={() => setOpen(false)}>
                        <Link href="/register">Create an account</Link>
                      </Button>
                      <Button asChild variant="outline" className="w-full" onClick={() => setOpen(false)}>
                        <Link href="/login">Log in</Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
