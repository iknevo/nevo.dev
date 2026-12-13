import type { ReactNode } from "react";

import { LoaderSmall } from "@/src/components/loader-small";

import AdminButton from "./admin-button";

type Props = {
  title: string;
  count?: number;
  action?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
};

export default function AdminSection({ title, count, action, id, className, children }: Props) {
  return (
    <section id={id} className={className}>
      <header className="short:mb-6 short:md:mb-8 mb-10 flex items-end justify-between gap-4 md:mb-14 md:gap-6">
        <h1 className="font-anton min-w-0 text-5xl leading-[0.9] break-words uppercase sm:text-7xl lg:text-8xl">
          {title}
          {count !== undefined && (
            <span className="text-primary ml-2 align-top font-mono text-xs leading-none sm:ml-3 sm:text-sm">
              ({count.toString().padStart(2, "0")})
            </span>
          )}
        </h1>
        {action}
      </header>
      {children}
    </section>
  );
}

export function AdminSectionLoading() {
  return (
    <div className="flex justify-center">
      <LoaderSmall className="py-20" />
    </div>
  );
}

export function AdminSectionError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 border-y border-white/10 py-8">
      <p className="text-xl text-white/60 sm:text-2xl">{message}</p>
      <AdminButton variant="quiet" onClick={onRetry} className="-ml-3">
        Try again
      </AdminButton>
    </div>
  );
}

export function AdminRefreshError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="mb-8 flex items-center justify-between gap-4 border-y border-white/10 py-2 font-mono text-sm">
      <p className="text-white/60">{message}</p>
      <AdminButton variant="quiet" onClick={onRetry} className="-mr-3">
        Try again
      </AdminButton>
    </div>
  );
}

export function AdminEmptyState({ children }: { children: ReactNode }) {
  return <p className="py-10 text-2xl text-white/50 sm:text-3xl">{children}</p>;
}
