import { ArrowUpRight, EyeOff } from "lucide-react";

export const rowClasses =
  "group/row focus-visible:outline-primary flex min-w-0 flex-1 items-start gap-6 py-6 text-left focus-visible:outline-2 focus-visible:outline-offset-4";

export const rowTitleClasses =
  "from-primary block bg-linear-to-r from-50% to-white to-50% bg-size-[200%] bg-clip-text bg-right break-words text-transparent transition-[background-position] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/row:bg-left group-focus-visible/row:bg-left motion-reduce:transition-none";

export function RowIndex({ index }: { index: number }) {
  return (
    <span className="group-hover/row:text-primary group-focus-visible/row:text-primary hidden pt-1 font-mono text-sm text-white/50 transition-colors duration-500 sm:block">
      _{(index + 1).toString().padStart(2, "0")}.
    </span>
  );
}

export function HiddenTag() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-1.5 py-0.5 font-mono text-xs leading-none text-white/50">
      <EyeOff aria-hidden="true" className="size-3" />
      hidden
    </span>
  );
}

export function ViewLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={label}
      title={label}
      className="hover:border-primary hover:bg-primary focus-visible:outline-primary mt-6 flex size-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/60 transition-colors duration-300 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      <ArrowUpRight aria-hidden="true" className="size-4" />
    </a>
  );
}
