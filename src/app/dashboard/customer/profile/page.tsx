import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/ui";
import { ProfileForm } from "@/components/dashboard/profile-form";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <div>
      <PageHeader title="My profile" description="Update your name, photo and contact information." />
      <ProfileForm />
    </div>
  );
}
