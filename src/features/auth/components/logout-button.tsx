"use client";

import { useRouter } from "next/navigation";

import { useLogout } from "@/src/features/auth/api/use-logout";

export default function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const { mutate, isPending } = useLogout();
  const handleLogout = () => {
    mutate(undefined, {
      onSuccess: () => {
        router.replace("/auth/login");
      },
    });
  };
  return (
    <button type="button" disabled={isPending} className={className} onClick={handleLogout}>
      {isPending ? "Logging out..." : "Log out"}
    </button>
  );
}
