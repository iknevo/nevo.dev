"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import { ArrowDown } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import Project from "@/src/components/project";
import ProjectImageModal from "@/src/components/project-image-modal";
import SectionTitle from "@/src/components/section-title";
import { PROJECTS_INITIAL_COUNT } from "@/src/config/constants";
import { useGetProjects } from "@/src/features/projects/api/use-get-projects";
import { cn } from "@/src/lib/utils";

import LoadError from "./load-error";
import { LoaderSmall } from "./loader-small";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SCROLL_KEY = "projects-scroll-y";
const EXPANDED_KEY = "projects-expanded";

const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export default function ProjectList() {
  const { data: projects = [], isLoading, isError, refetch, isFetching } = useGetProjects();
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const restoredScrollRef = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [modal, setModal] = useState({ active: false, index: 0 });
  const [expanded, setExpanded] = useState(
    () => typeof window !== "undefined" && sessionStorage.getItem(EXPANDED_KEY) === "1"
  );

  const hasMore = projects.length > PROJECTS_INITIAL_COUNT;
  const [collapsing, setCollapsing] = useState(false);
  const showingAll = expanded && !collapsing;
  const visibleProjects = expanded ? projects : projects.slice(0, PROJECTS_INITIAL_COUNT);

  useEffect(() => {
    document.documentElement.classList.toggle("cursor-hidden", modal.active);
    return () => document.documentElement.classList.remove("cursor-hidden");
  }, [modal.active]);

  useEffect(() => {
    let pointer: { x: number; y: number } | null = null;

    const track = (event: PointerEvent) => {
      pointer = event.pointerType === "mouse" ? { x: event.clientX, y: event.clientY } : null;
    };

    const sync = () => {
      if (!pointer || !canHover()) return;
      const item = document
        .elementFromPoint(pointer.x, pointer.y)
        ?.closest<HTMLElement>("[data-project-index]");
      const index =
        item && containerRef.current?.contains(item) ? Number(item.dataset.projectIndex) : null;

      setModal((current) => {
        if (index === null) return current.active ? { ...current, active: false } : current;
        return current.active && current.index === index ? current : { active: true, index };
      });
    };

    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      window.removeEventListener("pointermove", track);
      window.removeEventListener("scroll", sync);
    };
  }, []);

  useLayoutEffect(() => {
    if (!isLoading && projects.length > 0) {
      ScrollTrigger.refresh();
    }
  }, [isLoading, projects, expanded]);

  useLayoutEffect(() => {
    if (isLoading || restoredScrollRef.current) return;

    sessionStorage.removeItem(EXPANDED_KEY);
    const savedScroll = sessionStorage.getItem(SCROLL_KEY);
    if (savedScroll === null) return;

    const scrollY = Number(savedScroll);
    if (!Number.isFinite(scrollY)) return;

    restoredScrollRef.current = true;
    sessionStorage.removeItem(SCROLL_KEY);
    requestAnimationFrame(() => window.scrollTo(0, scrollY));
  }, [isLoading]);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      gsap
        .timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top bottom",
            end: "top 80%",
            toggleActions: "restart none none reverse",
            scrub: 1,
          },
        })
        .from(containerRef.current, { y: 150, opacity: 0 });
    },
    { scope: sectionRef, dependencies: [projects] }
  );

  useGSAP(
    () => {
      if (!expanded || !containerRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const revealed = gsap.utils
        .toArray<HTMLElement>(".project-item", containerRef.current)
        .slice(PROJECTS_INITIAL_COUNT);
      gsap.from(revealed, { y: 30, autoAlpha: 0, duration: 0.8, ease: "expo.out", stagger: 0.06 });
    },
    { scope: sectionRef, dependencies: [expanded] }
  );

  const handleEnter = (index: number) => {
    if (!canHover()) return;
    setModal({ active: true, index });
  };

  const handleLeave = () => {
    setModal((current) => ({ ...current, active: false }));
  };

  const saveScroll = () => {
    sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
    sessionStorage.setItem(EXPANDED_KEY, expanded ? "1" : "0");
  };

  const collapse = () => {
    const button = buttonRef.current;
    const extra = gsap.utils
      .toArray<HTMLElement>(".project-item", containerRef.current)
      .slice(PROJECTS_INITIAL_COUNT);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!button || extra.length === 0 || reduced) {
      setExpanded(false);
      return;
    }

    setCollapsing(true);
    const anchor = button.getBoundingClientRect().top;
    const keepButtonInPlace = () => {
      const drift = button.getBoundingClientRect().top - anchor;
      if (drift !== 0) window.scrollBy(0, drift);
    };

    gsap
      .timeline({
        onUpdate: keepButtonInPlace,
        onComplete: () => {
          setExpanded(false);
          setCollapsing(false);
        },
      })
      .to([...extra].reverse(), {
        autoAlpha: 0,
        y: -16,
        duration: 0.35,
        ease: "power2.in",
        stagger: 0.04,
      })
      .to(extra, { height: 0, overflow: "hidden", duration: 0.6, ease: "expo.inOut" }, "-=0.2");
  };

  const toggleExpanded = () => {
    if (collapsing) return;
    if (expanded) collapse();
    else setExpanded(true);
  };

  return (
    <section className="pb-section" id="selected-projects" ref={sectionRef}>
      <div className="container">
        <SectionTitle title="Selected Projects" />

        {isLoading ? (
          <LoaderSmall />
        ) : isError && projects.length === 0 ? (
          <LoadError what="projects" onRetry={() => refetch()} retrying={isFetching} />
        ) : projects.length === 0 ? (
          <p className="text-muted-foreground py-10 text-3xl">There are no projects yet.</p>
        ) : (
          <div ref={containerRef}>
            <div className="relative">
              <ProjectImageModal modal={modal} projects={visibleProjects} />
              <ul data-active={modal.active || undefined} className="group/projects flex flex-col">
                {visibleProjects.map((project, index) => (
                  <Project
                    key={project._id}
                    index={index}
                    active={modal.active && modal.index === index}
                    project={project}
                    onEnter={handleEnter}
                    onLeave={handleLeave}
                    onNavigate={saveScroll}
                  />
                ))}
              </ul>
            </div>

            {hasMore && (
              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  ref={buttonRef}
                  onClick={toggleExpanded}
                  aria-expanded={showingAll}
                  className="group/more focus-visible:outline-primary flex items-center rounded-full py-1 pl-2 text-lg text-white/80 transition-colors duration-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-xl"
                >
                  <span className="grid justify-items-end overflow-hidden py-1">
                    <RollingLabel visible={!showingAll} exit="up">
                      Show all projects
                    </RollingLabel>
                    <RollingLabel visible={showingAll} exit="down">
                      Show fewer
                    </RollingLabel>
                  </span>
                  <span
                    data-cursor-part
                    aria-hidden={showingAll}
                    className={cn(
                      "grid transition-[grid-template-columns,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                      showingAll ? "grid-cols-[0fr] opacity-0" : "grid-cols-[1fr] opacity-100"
                    )}
                  >
                    <span className="text-primary min-w-0 overflow-hidden pl-3 font-mono text-sm whitespace-nowrap">
                      ({projects.length.toString().padStart(2, "0")})
                    </span>
                  </span>
                  <span
                    data-cursor-part
                    className="group-hover/more:border-primary group-hover/more:bg-primary ml-4 flex size-11 items-center justify-center rounded-full border border-white/25 transition-colors duration-300 group-hover/more:text-black"
                  >
                    <ArrowDown
                      aria-hidden="true"
                      className={cn(
                        "size-5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        showingAll && "rotate-180"
                      )}
                    />
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function RollingLabel({
  visible,
  exit,
  children,
}: {
  visible: boolean;
  exit: "up" | "down";
  children: string;
}) {
  return (
    <span
      data-cursor-part
      aria-hidden={!visible}
      className={cn(
        "relative col-start-1 row-start-1 whitespace-nowrap transition-[translate,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        visible && "translate-y-0 opacity-100",
        !visible && "opacity-0",
        !visible && (exit === "up" ? "-translate-y-full" : "translate-y-full")
      )}
    >
      {children}
      <span className="bg-primary absolute bottom-0 left-0 h-px w-full origin-right scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/more:origin-left group-hover/more:scale-x-100" />
    </span>
  );
}
