"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { cn } from "@/src/lib/utils";

const navItems = [
  { label: "Projects", href: "/admin/projects", match: (p: string) => p === "/admin/projects" },
  { label: "Stack", href: "/admin/stack", match: (p: string) => p === "/admin/stack" },
  {
    label: "Experience",
    href: "/admin/experience",
    match: (p: string) => p === "/admin/experience",
  },
  { label: "Blog", href: "/admin/blog", match: (p: string) => p.startsWith("/admin/blog") },
  { label: "Resume", href: "/admin/resume", match: (p: string) => p === "/admin/resume" },
  {
    label: "Password",
    href: "/admin/update-password",
    match: (p: string) => p === "/admin/update-password",
  },
];

export default function AdminNav() {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    const active = activeRef.current;
    if (!nav || !active) return;
    const left = active.offsetLeft - nav.offsetLeft;
    const right = left + active.offsetWidth;
    if (left < nav.scrollLeft) nav.scrollLeft = left - 24;
    else if (right > nav.scrollLeft + nav.clientWidth)
      nav.scrollLeft = right - nav.clientWidth + 24;
  }, [pathname]);

  return (
    <nav ref={navRef} aria-label="Admin" className="-mx-6 overflow-x-auto px-6 md:mx-0 md:px-0">
      <ul className="flex w-max min-w-full gap-6 border-b border-white/10 font-mono text-sm md:gap-8">
        {navItems.map((item, index) => {
          const active = item.match(pathname);
          return (
            <li key={item.href}>
              <Link
                ref={active ? activeRef : undefined}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group focus-visible:outline-primary -mb-px flex items-baseline gap-2 border-b py-4 whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:-outline-offset-2",
                  active
                    ? "border-primary text-white"
                    : "border-transparent text-white/50 hover:text-white"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "text-xs transition-colors duration-300",
                    active ? "text-primary" : "group-hover:text-primary text-white/30"
                  )}
                >
                  _{(index + 1).toString().padStart(2, "0")}.
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
