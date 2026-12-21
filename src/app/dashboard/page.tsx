import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";

export default async function DashboardIndex() {
  const session = await getServerSession();
  if (!session) redirect("/login?redirect=/dashboard");
  redirect(`/dashboard/${session.user.role ?? "customer"}`);
}
