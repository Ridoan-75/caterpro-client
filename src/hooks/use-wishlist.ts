"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

export function useWishlist() {
  const { data: session } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isCustomer = session?.user && (session.user.role ?? "customer") === "customer";

  const ids = useQuery({
    queryKey: ["wishlist-ids"],
    queryFn: () => api<{ data: string[] }>("/api/wishlist/ids").then((r) => r.data),
    enabled: !!isCustomer,
    staleTime: 60_000,
  });

  const toggle = useMutation({
    mutationFn: (packageId: string) => api<{ saved: boolean; message: string }>(`/api/wishlist/${packageId}`, { method: "POST" }),
    onSuccess: (res, packageId) => {
      queryClient.setQueryData<string[]>(["wishlist-ids"], (prev = []) => (res.saved ? [...prev, packageId] : prev.filter((id) => id !== packageId)));
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success(res.message);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const onToggle = (packageId: string) => {
    if (!session?.user) {
      toast.info("Log in as a customer to save packages");
      router.push(`/login?redirect=/packages/${packageId}`);
      return;
    }
    if (!isCustomer) {
      toast.info("Wishlists are available for customer accounts");
      return;
    }
    toggle.mutate(packageId);
  };

  return { saved: new Set(ids.data ?? []), onToggle, canSave: !session?.user || isCustomer };
}
