"use client";

import { useLenis } from "lenis/react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import TransitionLink from "@/src/components/transition-link";
import { GENERAL_INFO, SOCIAL_LINKS } from "@/src/lib/data";
import { clearProjectListPosition } from "@/src/lib/project-list-position";
import { cn } from "@/src/lib/utils";

const MENU_LINKS = [
  { name: "Home", url: "#", section: "banner" },
  { name: "About", url: "#about-me", section: "about-me" },
  { name: "Stack", url: "#my-stack", section: "my-stack" },
  { name: "Experience", url: "#my-experience", section: "my-experience" },
  { name: "Projects", url: "#selected-projects", section: "selected-projects" },
];

const EASE_OUT_EXPO = "ease-[cubic-bezier(0.16,1,0.3,1)]";
const EASE_IN_EXPO = "ease-[cubic-bezier(0.7,0,0.84,0)]";
const EXIT_ITEMS_START_MS = 0;
const EXIT_ITEM_STAGGER_MS = 30;
const EXIT_BACKGROUND_DELAY_MS = 100;
const EXIT_PANEL_DELAY_MS = 200;
const EXIT_OVERLAY_DELAY_MS = 400;

function getCurrentSection() {
  let current = MENU_LINKS[0].section;
  for (const link of MENU_LINKS) {
    const element = document.getElementById(link.section);
    if (element && element.getBoundingClientRect().top <= window.innerHeight * 0.4) {
      current = link.section;
    }
  }
  return current;
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentSection, setCurrentSection] = useState<string | null>(null);
  const lenis = useLenis();
  const pathname = usePathname();
  const router = useRouter();
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pendingScrollRef = useRef<string | number | null>(null);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isMenuOpen) return;
      if (e.key === "Escape") {
        closeMenu();
        return;
      }
      if (e.key === "Tab" && menuPanelRef.current) {
        const focusable = menuPanelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen, closeMenu]);

  useEffect(() => {
    // Lenis scrolls programmatically, which `overflow: hidden` doesn't block, so pause it too.
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    if (isMenuOpen) {
      lenis?.stop();
    } else {
      lenis?.start();
      const target = pendingScrollRef.current;
      pendingScrollRef.current = null;
      if (target !== null) lenis?.scrollTo(target, { offset: target === 0 ? 0 : -50 });
    }
    return () => {
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [isMenuOpen, lenis]);

  const toggleMenu = () => {
    if (!isMenuOpen) {
      const isHome = pathname === "/" || pathname === "";
      setCurrentSection(isHome ? getCurrentSection() : null);
    }
    setIsMenuOpen((open) => !open);
  };

  const handleClick = (target: string) => {
    const isHome = pathname === "/" || pathname === "";

    if (!isHome) {
      clearProjectListPosition();
      if (target === "#") {
        router.push("/");
      } else {
        router.push("/");
        if (lenis)
          setTimeout(() => {
            lenis.scrollTo(target, { offset: -30 });
          }, 1000);
      }
      closeMenu();
      return;
    }

    pendingScrollRef.current = target === "#" ? 0 : target;
    closeMenu();
  };

  return (
    <>
      <nav className="fixed top-0 right-0 z-4" aria-label="Main navigation">
        <button
          ref={menuButtonRef}
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          className={cn("group absolute top-5 right-5 z-2 size-12 cursor-pointer md:right-10")}
          onClick={toggleMenu}
        >
          <span
            className={cn(
              "absolute top-1/2 left-1/2 inline-block h-0.5 w-3/5 -translate-x-1/2 -translate-y-[5px] rounded-full bg-white duration-300",
              {
                "-translate-y-1/2 rotate-45": isMenuOpen,
                "md:group-hover:rotate-12": !isMenuOpen,
              }
            )}
          ></span>
          <span
            className={cn(
              "absolute top-1/2 left-1/2 inline-block h-0.5 w-3/5 -translate-x-1/2 translate-y-[5px] rounded-full bg-white duration-300",
              {
                "-translate-y-1/2 -rotate-45": isMenuOpen,
                "md:group-hover:-rotate-12": !isMenuOpen,
              }
            )}
          ></span>
        </button>
      </nav>

      <div
        className={cn("overlay fixed inset-0 z-2 bg-black/70 transition-all duration-150", {
          "pointer-events-none invisible opacity-0": !isMenuOpen,
        })}
        style={{ transitionDelay: isMenuOpen ? "0ms" : `${EXIT_OVERLAY_DELAY_MS}ms` }}
        onClick={closeMenu}
      ></div>

      <div
        ref={menuPanelRef}
        id="mobile-menu"
        inert={!isMenuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        className={cn(
          "fixed top-0 right-0 z-3 h-svh w-full translate-x-full transform overflow-y-auto text-white transition-transform duration-700 sm:w-[500px] sm:max-w-[calc(100vw-3rem)] sm:border-l sm:border-white/10",
          "flex flex-col justify-between gap-12 px-8 pt-24 pb-10 sm:px-14",
          { "translate-x-0": isMenuOpen }
        )}
        style={{ transitionDelay: isMenuOpen ? "0ms" : `${EXIT_PANEL_DELAY_MS}ms` }}
      >
        <div
          className={cn(
            "fixed inset-0 z-[-1] translate-x-1/2 scale-150 rounded-[50%] bg-neutral-950 duration-700",
            {
              "translate-x-0": isMenuOpen,
            }
          )}
          style={{ transitionDelay: isMenuOpen ? "150ms" : `${EXIT_BACKGROUND_DELAY_MS}ms` }}
        ></div>

        <ul className="space-y-1">
          {MENU_LINKS.map((link, index) => {
            const current = currentSection === link.section;
            return (
              <li
                key={link.name}
                className={cn(
                  "transition-[opacity,translate]",
                  isMenuOpen
                    ? cn("translate-y-0 opacity-100 duration-700", EASE_OUT_EXPO)
                    : cn("translate-y-6 opacity-0 duration-[250ms]", EASE_IN_EXPO)
                )}
                style={{
                  transitionDelay: isMenuOpen
                    ? `${250 + index * 60}ms`
                    : `${EXIT_ITEMS_START_MS + (MENU_LINKS.length - 1 - index) * EXIT_ITEM_STAGGER_MS}ms`,
                }}
              >
                <button
                  onClick={() => handleClick(link.url)}
                  aria-current={current ? "true" : undefined}
                  className="group no-cursor font-anton focus-visible:outline-primary relative block cursor-pointer text-left text-5xl leading-[1.05] uppercase focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-6xl"
                >
                  <span
                    className={cn(
                      "block transition-transform duration-500 group-hover:translate-x-3 group-focus-visible:translate-x-3",
                      EASE_OUT_EXPO
                    )}
                  >
                    <span
                      className={cn(
                        "block text-transparent transition-[clip-path] duration-500 [-webkit-text-stroke:1.5px_rgb(255_255_255/0.75)] group-hover:[clip-path:inset(0_0_0_100%)] group-focus-visible:[clip-path:inset(0_0_0_100%)] motion-reduce:transition-none",
                        EASE_OUT_EXPO,
                        current ? "[clip-path:inset(0_0_0_100%)]" : "[clip-path:inset(0_0_0_0)]"
                      )}
                    >
                      {link.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "text-primary absolute inset-0 block transition-[clip-path] duration-500 group-hover:[clip-path:inset(0_0_0_0)] group-focus-visible:[clip-path:inset(0_0_0_0)] motion-reduce:transition-none",
                        EASE_OUT_EXPO,
                        current ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_100%_0_0)]"
                      )}
                    >
                      {link.name}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div
          className={cn(
            "space-y-10 transition-opacity duration-700",
            isMenuOpen ? "opacity-100 delay-500" : "opacity-0 duration-200"
          )}
        >
          <ul
            className="grid grid-flow-col grid-cols-2 gap-x-6 gap-y-3 border-t border-white/10 pt-6 font-mono text-sm text-white/70"
            style={{
              gridTemplateRows: `repeat(${Math.ceil((SOCIAL_LINKS.length + 2) / 2)}, auto)`,
            }}
          >
            <li>
              <TransitionLink
                href="/blog"
                onClick={() => {
                  clearProjectListPosition();
                  closeMenu();
                }}
                className="focus-visible:outline-primary inline-flex items-center gap-1 capitalize decoration-1 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                Blog
              </TransitionLink>
            </li>
            {SOCIAL_LINKS.map((link) => {
              const external = link.url.startsWith("http");
              return (
                <li key={link.name}>
                  <a
                    href={link.url}
                    {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                    className="focus-visible:outline-primary inline-flex items-center gap-1 capitalize decoration-1 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {link.name}
                    {external && <ArrowUpRight aria-hidden="true" className="size-3.5" />}
                  </a>
                </li>
              );
            })}
            <li>
              <Link
                href="/resume"
                target="_blank"
                className="focus-visible:outline-primary inline-flex items-center gap-1 decoration-1 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                Resume
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </Link>
            </li>
          </ul>

          <div>
            <p className="mb-2 font-mono text-xs text-white/45">Get in touch</p>
            <a
              href={`mailto:${GENERAL_INFO.email}`}
              className="hover:text-primary focus-visible:outline-primary text-xl font-medium decoration-2 underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-2xl"
            >
              {GENERAL_INFO.email}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
