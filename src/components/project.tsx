import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef } from "react";

import TransitionLink from "@/src/components/transition-link";
import { PROJECT_CARD_SKILLS_COUNT } from "@/src/config/constants";
import { ProjectResponse } from "@/src/types";

interface Props {
  index: number;
  active: boolean;
  project: ProjectResponse;
  onEnter: (index: number) => void;
  onLeave: () => void;
  onNavigate: () => void;
}

gsap.registerPlugin(useGSAP);

export default function Project({ index, active, project, onEnter, onLeave, onNavigate }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => () => {
      timelineRef.current?.kill();
    },
    { scope: svgRef }
  );

  const drawIcon = () => {
    const svg = svgRef.current;
    if (!svg) return;
    timelineRef.current?.kill();

    const paths = Array.from(svg.querySelectorAll("path"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      gsap.set(svg, { autoAlpha: 1 });
      return;
    }

    paths.forEach((path) => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    });

    timelineRef.current = gsap
      .timeline()
      .set(svg, { autoAlpha: 1 })
      .to(paths[0], { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" })
      .to(paths[1], { strokeDashoffset: 0, duration: 0.3, ease: "power2.out" }, "<0.2")
      .to(paths[2], { strokeDashoffset: 0, duration: 0.3, ease: "power2.out" });
  };

  const hideIcon = () => {
    timelineRef.current?.kill();
    timelineRef.current = null;
    if (svgRef.current) gsap.set(svgRef.current, { autoAlpha: 0 });
  };

  useGSAP(
    () => {
      if (active) drawIcon();
      else hideIcon();
    },
    { dependencies: [active] }
  );

  const stack = project.techStack.slice(0, PROJECT_CARD_SKILLS_COUNT);

  return (
    <li className="project-item" data-project-index={index}>
      <TransitionLink
        href={`/projects/${project.slug}`}
        onClick={onNavigate}
        data-active={active || undefined}
        onMouseEnter={() => onEnter(index)}
        onMouseLeave={onLeave}
        onFocus={drawIcon}
        onBlur={hideIcon}
        className="group no-cursor focus-visible:outline-primary block border-b border-white/10 py-7 transition-opacity duration-500 focus-visible:opacity-100! focus-visible:outline-2 focus-visible:outline-offset-4 pointer-fine:py-5 pointer-fine:group-data-active/projects:opacity-30 pointer-fine:group-has-[a:focus-visible]/projects:opacity-30 pointer-fine:data-active:opacity-100!"
      >
        <div className="overflow-hidden rounded-lg border border-white/10 pointer-fine:hidden">
          <Image
            src={project.thumbnail}
            alt={`${project.name} preview`}
            width={1600}
            height={1000}
            sizes="100vw"
            className="block h-auto w-full transition-transform duration-300 group-active:scale-[1.02]"
          />
        </div>

        <div className="mt-4 mb-2.5 flex items-center justify-between font-mono text-xs text-white/50 pointer-fine:hidden">
          <span className="group-active:text-primary transition-colors">
            _{(index + 1).toString().padStart(2, "0")}.
          </span>
          <span>{project.year}</span>
        </div>

        <div className="flex items-start gap-6">
          <span className="group-data-active:text-primary group-focus-visible:text-primary hidden pt-1 font-mono text-sm text-white/50 transition-colors duration-500 pointer-fine:block">
            _{(index + 1).toString().padStart(2, "0")}.
          </span>

          <div className="min-w-0 flex-1">
            <h3 className="font-anton flex items-center gap-4 text-3xl leading-none uppercase sm:text-4xl lg:text-5xl">
              <span className="from-primary min-w-0 bg-linear-to-r from-50% to-white to-50% bg-size-[200%] bg-clip-text bg-right break-words text-transparent transition-[background-position] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-active:bg-left group-focus-visible:bg-left motion-reduce:transition-none">
                {project.name}
              </span>
              <svg
                ref={svgRef}
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="invisible hidden size-6 shrink-0 text-white opacity-0 sm:size-8 pointer-fine:block"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <path d="M10 14 21 3" />
                <path d="M15 3h6v6" />
              </svg>
            </h3>

            {stack.length > 0 && (
              <ul className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/70 sm:text-base pointer-fine:mt-3">
                {stack.map((tech, i) => (
                  <li key={tech} className="flex items-center gap-3">
                    {tech}
                    {i !== stack.length - 1 && (
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-white/30" />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <span className="hidden pt-1 font-mono text-sm text-white/50 pointer-fine:block">
            {project.year}
          </span>
        </div>
      </TransitionLink>
    </li>
  );
}
