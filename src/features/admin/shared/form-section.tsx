import type { ReactNode } from "react";

import { cn } from "@/src/lib/utils";

type Props = {
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
};

export default function FormSection({ title, description, className, children }: Props) {
  return (
    <section
      className={cn(
        "space-y-5 border-t border-white/10 pt-8 [counter-increment:form-section] first:border-t-0 first:pt-0",
        className
      )}
    >
      <div>
        <h3 className="flex items-baseline gap-3">
          <span aria-hidden="true" className="text-primary font-mono text-xs">
            _<span className="before:content-[counter(form-section,decimal-leading-zero)]" />.
          </span>
          <span className="font-anton text-2xl leading-none uppercase">{title}</span>
        </h3>
        {description && <p className="mt-2 font-mono text-xs text-white/40">{description}</p>}
      </div>
      {children}
    </section>
  );
}
