import {
  BarChart3,
  CalendarDays,
  CalendarRange,
  ClipboardList,
  CreditCard,
  Heart,
  LayoutDashboard,
  PackageSearch,
  Receipt,
  Store,
  Tags,
  UserRound,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const NAV: Record<Role, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/customer/packages", label: "Explore Packages", icon: PackageSearch },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: ClipboardList },
    { href: "/dashboard/customer/payments", label: "Payment History", icon: CreditCard },
    { href: "/dashboard/customer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/customer/profile", label: "Profile", icon: UserRound },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/manager/packages", label: "My Packages", icon: UtensilsCrossed },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: ClipboardList },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: CalendarRange },
    { href: "/dashboard/manager/calendar", label: "Event Calendar", icon: CalendarDays },
    { href: "/dashboard/manager/payments", label: "Payments & Revenue", icon: BarChart3 },
    { href: "/dashboard/manager/profile", label: "Business Profile", icon: Store },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/managers", label: "Catering Managers", icon: Store },
    { href: "/dashboard/admin/customers", label: "Users & Customers", icon: Users },
    { href: "/dashboard/admin/packages", label: "Packages", icon: UtensilsCrossed },
    { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/admin/profile", label: "My Profile", icon: UserRound },
  ],
};

export const ROLE_TITLE: Record<Role, string> = {
  customer: "Customer",
  manager: "Catering Manager",
  admin: "Administrator",
};
