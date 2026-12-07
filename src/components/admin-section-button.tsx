import { Plus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  children: string;
  icon?: ReactNode;
} & (
  | { href: string; onClick?: never; disabled?: never }
  | { href?: never; onClick: () => void; disabled?: boolean }
);

const classes =
  "group/action focus-visible:outline-primary flex w-fit shrink-0 items-center gap-4 rounded-full text-lg md:py-1 md:pl-2 text-white/80 transition-colors duration-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-50";

export default function AdminSectionButton({ children, icon, ...rest }: Props) {
  const content = (
    <>
      <span className="relative py-1 max-md:sr-only">
        {children}
        <span className="bg-primary absolute bottom-0 left-0 h-px w-full origin-right scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/action:origin-left group-hover/action:scale-x-100 group-focus-visible/action:origin-left group-focus-visible/action:scale-x-100 motion-reduce:transition-none" />
      </span>
      <span className="group-hover/action:border-primary group-hover/action:bg-primary flex size-11 items-center justify-center rounded-full border border-white/25 transition-colors duration-300 group-hover/action:text-black [&_svg]:size-5">
        {icon ?? <Plus aria-hidden="true" />}
      </span>
    </>
  );

  if (rest.href !== undefined) {
    return (
      <Link href={rest.href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={rest.onClick} disabled={rest.disabled} className={classes}>
      {content}
    </button>
  );
}
