import type { ReactNode } from "react";

import { LoaderSmall } from "@/src/components/loader-small";
import { Button } from "@/src/components/ui/button";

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
      <header className="mb-10 flex items-end justify-between gap-4 md:mb-14 md:gap-6">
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
    <div className="dark flex flex-col items-center gap-4 rounded-lg border border-dashed border-white/15 p-10 text-center">
      <p className="text-muted-foreground">{message}</p>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export function AdminRefreshError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="dark mb-6 flex items-center justify-between gap-4 rounded-md border border-dashed border-white/15 px-4 py-3 text-sm">
      <p className="text-muted-foreground">{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export function AdminEmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="dark text-muted-foreground py-10 text-center text-xl md:text-2xl">{children}</p>
  );
}
