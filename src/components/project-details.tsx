"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import { useLenis } from "lenis/react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { type CSSProperties, useLayoutEffect } from "react";

import ImageWithLightbox from "@/src/components/image-with-lightbox";
import TransitionLink from "@/src/components/transition-link";
import { useGetProject } from "@/src/features/projects/api/use-get-project";

import LoadError from "./load-error";
import { LoaderSmall } from "./loader-small";
import RelatedProjects from "./related-projects";

interface Props {
  id: string;
}

const fade = (index: number) => ({ "--fade-index": index }) as CSSProperties;

gsap.registerPlugin(ScrollTrigger);

export default function ProjectDetails({ id }: Props) {
  const { data: project, isLoading, isError, refetch, isFetching } = useGetProject(id);
  const lenis = useLenis();

  useLayoutEffect(() => {
    const scrollToTop = () => {
      window.scrollTo(0, 0);
      lenis?.scrollTo(0, { immediate: true, force: true });
    };

    scrollToTop();
    const frame = requestAnimationFrame(scrollToTop);
    return () => cancelAnimationFrame(frame);
  }, [id, lenis]);

  useLayoutEffect(() => {
    if (!isLoading && project) {
      const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(frame);
    }
  }, [isLoading, project]);

  return (
    <section className="pt-5 pb-14">
      <div className="container">
        <TransitionLink
          href="/"
          className="group mb-12 inline-flex h-12 items-center gap-2 md:mb-16"
        >
          <ArrowLeft className="group-hover:text-primary transition-all duration-300 group-hover:-translate-x-1" />
          Back
        </TransitionLink>
        {isLoading ? (
          <div
            className="flex min-h-[50vh] items-center justify-center py-10"
            aria-label="Loading project"
          >
            <LoaderSmall />
          </div>
        ) : isError && !project ? (
          <LoadError what="this project" onRetry={() => refetch()} retrying={isFetching} />
        ) : !project ? (
          <div className="flex min-h-[50vh] items-center justify-center py-10">
            <p className="dark slide-up text-muted-foreground py-10 text-center text-3xl md:text-4xl">
              Project not found <span className="text-primary">!</span>
            </p>
          </div>
        ) : (
          <>
            <header className="mb-10 md:mb-14">
              <p className="fade-in-later mb-4 font-mono text-sm text-white/50" style={fade(0)}>
                {project.year}
              </p>
              <h1
                className="fade-in-later font-anton text-5xl leading-[0.95] break-words uppercase sm:text-6xl lg:text-8xl"
                style={fade(1)}
              >
                {project.name}
              </h1>
              {(project.liveUrl || project.sourceCode) && (
                <div
                  className="fade-in-later mt-6 flex flex-wrap gap-x-6 gap-y-3 font-mono text-sm"
                  style={fade(2)}
                >
                  {[
                    { label: "Live site", url: project.liveUrl },
                    { label: "Source code", url: project.sourceCode },
                  ]
                    .filter((link) => link.url)
                    .map((link) => (
                      <a
                        key={link.label}
                        href={link.url!}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="group hover:text-primary focus-visible:outline-primary inline-flex items-center gap-1 text-white/80 underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
                      >
                        {link.label}
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </a>
                    ))}
                </div>
              )}
            </header>

            <figure className="fade-in-later relative" style={fade(3)}>
              <ImageWithLightbox
                src={project.thumbnail}
                alt={`${project.name} project preview`}
                className="w-full overflow-hidden rounded-lg border border-white/10 bg-black"
              >
                <Image
                  src={project.thumbnail}
                  alt={`${project.name} project preview`}
                  width={1600}
                  height={1000}
                  priority
                  sizes="(min-width: 1280px) 1148px, calc(100vw - 3rem)"
                  className="block h-auto w-full"
                />
              </ImageWithLightbox>
            </figure>

            <div className="mt-14 space-y-14 md:mt-20">
              {project.description && (
                <p
                  className="fade-in-later text-xl leading-relaxed text-white/85 sm:text-2xl"
                  style={fade(4)}
                >
                  {project.description}
                </p>
              )}

              {project.features.length > 0 && (
                <div className="fade-in-later" style={fade(5)}>
                  <h2 className="mb-5 font-mono text-sm text-white/45">Key features</h2>
                  <ul className="divide-y divide-white/10 border-y border-white/10">
                    {project.features.map((feature) => (
                      <li key={feature} className="flex gap-4 py-3.5 text-lg text-white/80">
                        <span
                          aria-hidden="true"
                          className="text-primary font-mono text-sm leading-7"
                        >
                          +
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.techStack.length > 0 && (
                <div className="fade-in-later" style={fade(6)}>
                  <h2 className="mb-4 font-mono text-sm text-white/45">Stack</h2>
                  <ul className="flex flex-wrap gap-2 font-mono text-sm">
                    {project.techStack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-white/10 px-2.5 py-1 text-white/80"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <RelatedProjects currentProjectId={project._id} />
          </>
        )}
      </div>
    </section>
  );
}
