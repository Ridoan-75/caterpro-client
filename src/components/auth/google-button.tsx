"use client";

import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function GoogleButton({ label, callbackURL }: { label: string; callbackURL: string }) {
  const [loading, setLoading] = useState(false);

  const onClick = async () => {
    setLoading(true);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL,
      errorCallbackURL: "/login?error=google",
    });
    if (error) {
      setLoading(false);
      toast.error(error.message?.toLowerCase().includes("provider") ? "Google sign-in is not configured on this server yet." : (error.message ?? "Google sign-in failed"));
    }
  };

  return (
    <Button type="button" variant="outline" size="lg" className="w-full" onClick={onClick} disabled={loading}>
      <FcGoogle className="size-5" /> {loading ? "Redirecting to Google..." : label}
    </Button>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-xs font-medium uppercase tracking-widest text-muted-foreground">
      <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
    </div>
  );
}
