"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import { useLayoutEffect, useRef } from "react";

import SectionTitle from "@/src/components/section-title";
import { useGetExperience } from "@/src/features/admin/experience/api/use-get-experience";

import LoadError from "./load-error";
import { LoaderSmall } from "./loader-small";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Experiences() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { data: experience = [], isLoading, isError, refetch, isFetching } = useGetExperience();

  useLayoutEffect(() => {
    if (!isLoading && experience.length > 0) {
      ScrollTrigger.refresh();
    }
  }, [isLoading, experience]);

  useGSAP(
    () => {
      if (!experience.length) return;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 60%",
          end: "bottom 50%",
          scrub: 1,
        },
      });

      tl.from(".experience-item", {
        y: 50,
        opacity: 0,
        stagger: 0.3,
      });
    },
    { scope: containerRef, dependencies: [experience] }
  );

  useGSAP(
    () => {
      if (!experience.length) return;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "bottom 50%",
          end: "bottom 20%",
          scrub: 1,
        },
      });

      tl.to(containerRef.current, {
        y: -150,
        opacity: 0,
      });
    },
    { scope: containerRef, dependencies: [experience] }
  );

  return (
    <section className="py-section" id="my-experience">
      <div className="container" ref={containerRef}>
        <SectionTitle title="My Experience" />

        {isLoading ? (
          <LoaderSmall />
        ) : isError && experience.length === 0 ? (
          <LoadError what="my experience" onRetry={() => refetch()} retrying={isFetching} />
        ) : experience.length === 0 ? (
          <p className="dark slide-up text-muted-foreground py-10 text-3xl">
            There&apos;s no experience added yet
          </p>
        ) : (
          <div className="grid gap-10">
            {experience.map((item) => (
              <div key={item._id} className="experience-item">
                <p className="max-w-3xl text-2xl leading-tight text-white md:text-4xl">
                  {item.title}
                </p>
                <p className="mt-3 text-base text-white/70 md:text-lg">{item.company}</p>
                <p className="mt-1 font-mono text-sm text-white/50">
                  {item.startDate} - {item.endDate || "Present"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
