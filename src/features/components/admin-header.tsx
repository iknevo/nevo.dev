"use client";

import { ArrowUpRight } from "lucide-react";

import { Skeleton } from "@/src/components/ui/skeleton";
import { useMe } from "@/src/features/auth/api/use-me";
import LogoutButton from "@/src/features/auth/components/logout-button";

export const adminTextLinkClasses =
  "focus-visible:outline-primary inline-flex items-center gap-1 text-white/70 decoration-1 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50";

export const AdminHeader = () => {
  const meQuery = useMe();

  return (
    <header className="short:h-14 flex h-20 items-center justify-between gap-4 font-mono text-sm">
      {meQuery.isPending ? (
        <Skeleton className="h-4 w-32" />
      ) : meQuery.isError || !meQuery.data ? (
        <p className="flex items-center gap-3 text-white/50">
          Couldn&apos;t load your account.
          <button type="button" className={adminTextLinkClasses} onClick={() => meQuery.refetch()}>
            Retry
          </button>
        </p>
      ) : (
        <p className="min-w-0 truncate">
          {meQuery.data.user.name}
          <span className="text-white/40"> / admin</span>
        </p>
      )}

      <div className="flex shrink-0 items-center gap-6">
        <a href="/" target="_blank" rel="noreferrer noopener" className={adminTextLinkClasses}>
          View site
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </a>
        <LogoutButton className={adminTextLinkClasses} />
      </div>
    </header>
  );
};
