"use client";

import { RotateCw } from "lucide-react";

import { cn } from "@/src/lib/utils";

type Props = {
  what: string;
  onRetry: () => void;
  retrying?: boolean;
  className?: string;
};

export default function LoadError({ what, onRetry, retrying = false, className }: Props) {
  return (
    <div role="alert" className={cn("flex flex-col items-start gap-5 py-10", className)}>
      <p className="text-xl text-white/70 sm:text-2xl">
        Couldn&apos;t load {what}. <span className="text-primary">Something went wrong.</span>
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="group focus-visible:outline-primary inline-flex items-center gap-2 border border-white/25 px-4 py-2 font-mono text-sm text-white/80 transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-50"
      >
        <RotateCw
          aria-hidden="true"
          className={cn(
            "size-4 transition-transform group-hover:rotate-90",
            retrying && "animate-spin"
          )}
        />
        Try again
      </button>
    </div>
  );
}
