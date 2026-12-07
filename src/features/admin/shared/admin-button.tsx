import type { ButtonHTMLAttributes } from "react";

import { ButtonFill, buttonClasses } from "@/src/components/button";
import { cn } from "@/src/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "quiet" | "danger";
  size?: "default" | "sm";
};

const base =
  "focus-visible:outline-primary inline-flex h-10 shrink-0 items-center justify-center gap-2 text-xs uppercase tracking-widest transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0";

export default function AdminButton({
  variant = "primary",
  size = "default",
  type = "button",
  className,
  children,
  ...props
}: Props) {
  if (variant === "primary") {
    return (
      <button
        type={type}
        className={buttonClasses(
          "primary",
          cn(
            "focus-visible:outline-primary h-10 shrink-0 rounded-md px-5 py-0 text-sm font-semibold text-white transition-colors duration-500 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0",
            size === "sm" && "h-8 px-4 text-xs",
            className
          )
        )}
        {...props}
      >
        <ButtonFill />
        <span className="z-1 inline-flex items-center gap-2">{children}</span>
      </button>
    );
  }

  return (
    <button
      type={type}
      className={cn(
        base,
        "rounded-md px-3",
        size === "sm" && "h-8",
        variant === "quiet"
          ? "text-white/60 hover:text-white"
          : "text-destructive/80 hover:text-destructive",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
