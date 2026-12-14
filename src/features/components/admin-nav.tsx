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
      <ul className="flex w-max min-w-full gap-6 border-b border-white/10 text-base md:gap-8">
        {navItems.map((item) => {
          const active = item.match(pathname);
          return (
            <li key={item.href}>
              <Link
                ref={active ? activeRef : undefined}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group -mb-px flex items-baseline border-b-2 py-4 font-medium whitespace-nowrap transition-colors duration-300 outline-none",
                  active
                    ? "border-primary text-white"
                    : "border-transparent text-white/50 hover:text-white"
                )}
              >
                <span
                  data-cursor-part
                  className="group-focus-visible:outline-primary -mx-2 -my-1 px-2 py-1 group-focus-visible:outline-2 group-focus-visible:outline-offset-4"
                >
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
