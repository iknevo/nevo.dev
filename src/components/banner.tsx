"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import { useEffect, useRef, useState } from "react";

import { ButtonFill, buttonClasses } from "@/src/components/button";
import Magnet from "@/src/components/magnet";
import { preloaderRevealDelay } from "@/src/components/preloader";
import ShinyText from "@/src/components/shiny-text";

import TransitionLink from "./transition-link";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Banner() {
  const containerRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useGSAP(
    () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "bottom 70%",
          end: "bottom 10%",
          scrub: 1,
        },
      });

      tl.fromTo(".slide-up-and-fade", { y: 0 }, { y: -150, opacity: 0, stagger: 0.02 });
    },
    { scope: containerRef }
  );

  useGSAP(
    () => {
      const revealAt = performance.now() + preloaderRevealDelay() * 1000;
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 1024px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions ?? {};
          if (reduceMotion) return;

          const revealTag = (selector: string) =>
            gsap.from(selector, { autoAlpha: 0, x: -8, duration: 0.6, ease: "power3.out" });

          const tl = gsap.timeline({ paused: true }).add(revealTag(".code-tag-open"));

          if (isDesktop) {
            tl.from(
              ".code-line",
              {
                yPercent: 110,
                rotate: 3,
                transformOrigin: "0% 100%",
                duration: 1,
                ease: "expo.out",
                stagger: 0.1,
              },
              0.15
            ).add(revealTag(".code-tag-close"), 0.55);
          } else {
            tl.from(
              ".code-body",
              { autoAlpha: 0, y: 16, duration: 0.8, ease: "power3.out" },
              0.15
            ).add(revealTag(".code-tag-close"), 0.4);
          }

          ScrollTrigger.create({
            trigger: codeRef.current,
            start: "top+=100 bottom",
            once: true,
            onEnter: () => {
              const wait = Math.max(0, (revealAt - performance.now()) / 1000);
              gsap.delayedCall(wait, () => tl.play());
            },
          });
        }
      );
    },
    { scope: codeRef }
  );

  return (
    <section id="banner" className="relative">
      <div
        className="container flex min-h-svh justify-center gap-14 max-lg:flex-col max-md:pb-24 lg:items-end lg:justify-between lg:gap-0"
        ref={containerRef}
      >
        <div className="max-w-[544px] flex-col items-start justify-center self-center pt-28 max-lg:flex md:pt-0">
          <h1
            className="banner-title slide-up-and-fade font-anton mb-6 flex flex-col leading-[0.92] uppercase"
            style={{ fontSize: "clamp(3rem, 14vw, 7.5rem)" }}
          >
            <span className="text-primary cursor">Full-Stack</span>
            <span className="cursor text-transparent [-webkit-text-stroke:1.5px_rgb(255_255_255/0.9)] md:[-webkit-text-stroke:2px_rgb(255_255_255/0.9)]">
              Developer
            </span>
          </h1>
          <ShinyText
            className="slide-up-and-fade cursor text-lg md:text-xl"
            text="Hi! I'm Ahmed also known as NEVO. A Full Stack Developer with hands-on experience through building high-performance, scalable, and responsive web solutions."
          />
          <Magnet magnetStrength={4} disabled={isMobile}>
            <TransitionLink
              href="/blog"
              className={buttonClasses(
                "primary",
                "banner-Button slide-up-and-fade cursor text-primary-foreground mt-9 px-6 py-3 text-base font-semibold transition-colors duration-500 hover:text-black sm:text-lg"
              )}
            >
              <ButtonFill />
              <span className="z-1">My Blog</span>
            </TransitionLink>
          </Magnet>
        </div>

        <div className="cursor lg:mb-20">
          <code
            ref={codeRef}
            className="slide-up-and-fade flex flex-col text-xs tracking-wider text-white/80 md:text-sm lg:tracking-widest lg:text-white"
          >
            <span className="code-tag-open text-primary block text-lg font-bold">{"<span>"}</span>
            {/* Same markup on every screen size: separate lines for the reveal on desktop, one
                flowing paragraph below lg. */}
            <div className="code-body inline-block leading-7 max-lg:ms-4 lg:translate-x-5">
              <div className="wrapper overflow-hidden max-lg:inline">
                <span className="code-line inline-block max-lg:inline">
                  Proficient in the latest web technologies and{" "}
                </span>
              </div>
              <div className="wrapper overflow-hidden max-lg:inline">
                <span className="code-line inline-block max-lg:inline">
                  frameworks, continuously expanding my skill set{" "}
                </span>
              </div>
              <div className="wrapper overflow-hidden max-lg:inline">
                <span className="code-line inline-block max-lg:inline">
                  to stay at the forefront of the industry.
                </span>
              </div>
            </div>
            <span className="code-tag-close text-primary block text-lg font-bold">{"</span>"}</span>
          </code>
        </div>
      </div>
    </section>
  );
}
