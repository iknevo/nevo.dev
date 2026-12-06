"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import { useRef } from "react";

import SectionTitle from "@/src/components/section-title";
import { getAge } from "@/src/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function AboutMe() {
  const container = useRef<HTMLDivElement>(null);
  const age = getAge("2002-09-21");

  useGSAP(
    () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          id: "about-me-in",
          trigger: container.current,
          start: "top 70%",
          end: "bottom bottom",
          scrub: 0.5,
        },
      });

      tl.from(".slide-up-and-fade", {
        y: 150,
        opacity: 0,
        stagger: 0.05,
      });
    },
    { scope: container }
  );

  useGSAP(
    () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          id: "about-me-out",
          trigger: container.current,
          start: "bottom 50%",
          end: "bottom 10%",
          scrub: 0.5,
        },
      });

      // Animate the container, not the children: the in-animation above already tweens y/opacity
      // on the children, and two scrubbed tweens on the same properties fight each other.
      tl.to(container.current, {
        y: -150,
        opacity: 0,
      });
    },
    { scope: container }
  );

  const facts = [
    { label: "Based in", value: "Cairo, Egypt" },
    { label: "Age", value: String(age) },
    { label: "Role", value: "Full-stack developer" },
    { label: "Off hours", value: "Tweaking my Neovim config" },
  ];

  return (
    <section className="pb-section" id="about-me">
      <div className="container" ref={container}>
        <div className="slide-up-and-fade">
          <SectionTitle title="Who I Am" />
        </div>

        <p className="slide-up-and-fade border-b border-white/10 pb-3 text-gray-400">This is me.</p>

        <div className="grid items-start gap-12 pt-10 md:grid-cols-12 md:gap-8 md:pt-14">
          <div className="cursor md:col-span-5">
            <h3 className="slide-up-and-fade font-anton text-6xl leading-none uppercase sm:text-7xl">
              I&apos;m <span className="text-primary">Ahmed</span>.
            </h3>

            <dl className="mt-8 max-w-sm font-mono text-sm">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="slide-up-and-fade flex items-baseline justify-between gap-6 border-b border-white/10 py-3"
                >
                  <dt className="text-xs tracking-[0.12em] text-white/45 uppercase">
                    {fact.label}
                  </dt>
                  <dd className="text-right text-white/85">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="cursor space-y-6 text-lg leading-relaxed text-white/70 md:col-span-6 md:col-start-7 md:text-xl">
            <p className="slide-up-and-fade">
              I&apos;m a <span className="text-white">full-stack developer</span> who turns ideas
              into working products. I handle the whole journey: the data and the API behind the
              scenes, and the interface people actually touch.
            </p>
            <p className="slide-up-and-fade">
              I care about <span className="text-white">performance</span>,{" "}
              <span className="text-white">accessibility</span> and code that scales, so what I ship
              works for the people using it and for the business behind it.
            </p>
            <p className="slide-up-and-fade">
              Shipping features is the easy part. I aim for products that feel fast, stay
              maintainable, and actually move the numbers.
            </p>
          </div>
        </div>

        <p className="cursor slide-up-and-fade font-anton mt-24 text-center text-4xl leading-[1.05] text-balance uppercase sm:text-5xl md:mt-32 lg:text-7xl">
          <span className="text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.85)] md:[-webkit-text-stroke:1.5px_rgb(255_255_255/0.85)]">
            I can&apos;t stop
          </span>{" "}
          <span className="text-primary">configuring my code editor</span>
        </p>
      </div>
    </section>
  );
}
