"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

const LETTERS = ["N", "E", "V", "O"];
const COLUMNS = 6;
const COLUMNS_EXIT_AT = 0.9;
const COLUMN_EXIT_DURATION = 0.55;
const COLUMN_EXIT_STAGGER = 0.04;

export function preloaderWillPlay() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function preloaderRevealDelay() {
  if (!preloaderWillPlay()) return 0;
  return COLUMNS_EXIT_AT + COLUMN_EXIT_STAGGER * (COLUMNS - 1) + COLUMN_EXIT_DURATION / 2;
}

export default function Preloader() {
  const preloaderRef = useRef<HTMLDivElement>(null);
  const shouldPlayRef = useRef<boolean | null>(null);

  useGSAP(
    () => {
      const root = preloaderRef.current;
      if (!root) return;

      if (shouldPlayRef.current === null) {
        shouldPlayRef.current = preloaderWillPlay();
      }
      if (!shouldPlayRef.current) {
        gsap.set(root, { autoAlpha: 0, display: "none" });
        return;
      }

      gsap
        .timeline({
          onComplete: () => {
            gsap.set(root, { display: "none" });
          },
        })
        .set(".preloader-letter", { yPercent: 110, autoAlpha: 1 })
        .to(".preloader-letter", {
          yPercent: 0,
          duration: 0.45,
          ease: "expo.out",
          stagger: 0.06,
        })
        .to(
          ".preloader-letter",
          { yPercent: -110, duration: 0.35, ease: "expo.in", stagger: 0.03 },
          0.55
        )
        .to(
          ".preloader-column",
          {
            yPercent: -100,
            duration: COLUMN_EXIT_DURATION,
            ease: "expo.inOut",
            stagger: COLUMN_EXIT_STAGGER,
          },
          COLUMNS_EXIT_AT
        );
    },
    { scope: preloaderRef }
  );

  return (
    <div ref={preloaderRef} aria-hidden="true" className="fixed inset-0 z-9999 flex">
      {Array.from({ length: COLUMNS }, (_, index) => (
        <div key={index} className="preloader-column h-full flex-1 bg-black" />
      ))}
      <p
        className="font-anton text-primary absolute top-1/2 left-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 overflow-hidden leading-none uppercase"
        style={{ fontSize: "clamp(6rem, 22vw, 14rem)" }}
      >
        {LETTERS.map((letter) => (
          <span key={letter} className="preloader-letter invisible inline-block">
            {letter}
          </span>
        ))}
      </p>
    </div>
  );
}
