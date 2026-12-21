import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import type { Role } from "@/types";

export async function getServerSession() {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch {
    return null;
  }
}

/** Server-side guard used by dashboard layouts. */
export async function requireRole(role: Role) {
  const session = await getServerSession();
  if (!session) redirect(`/login?redirect=/dashboard/${role}`);
  const current = (session.user.role as Role | undefined) ?? "customer";
  if (current !== role) redirect("/unauthorized");
  return session;
}
