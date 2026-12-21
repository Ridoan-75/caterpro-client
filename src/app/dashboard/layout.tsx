import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getServerSession } from "@/lib/session";
import type { Role } from "@/types";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | CaterPro Dashboard" },
  robots: { index: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (!session) redirect("/login?redirect=/dashboard");
  const user = session.user;
  return (
    <DashboardShell initialUser={{ name: user.name, email: user.email, image: user.image, role: ((user.role as Role) ?? "customer") as Role }}>
      {children}
    </DashboardShell>
  );
}
