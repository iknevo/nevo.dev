"use client";

import Lenis from "lenis";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/src/lib/utils";

const TICK_COUNT = 24;
const TICK_GAP_PX = 6;
const EASE_OUT_EXPO = "ease-[cubic-bezier(0.16,1,0.3,1)]";

export default function ScrollProgressIndicator() {
  const [hidden, setHidden] = useState(true);
  const lenis = useLenis();
  const ticksRef = useRef<(HTMLSpanElement | null)[]>([]);
  const barRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(-1);
  const hiddenRef = useRef(true);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!lenis) return;

    const handleScroll = ({ progress }: Lenis) => {
      const clamped = Math.min(Math.max(progress, 0), 1);
      const activeIndex = Math.round(clamped * (TICK_COUNT - 1));

      if (barRef.current) barRef.current.style.height = `${clamped * 100}%`;

      if (activeIndex !== activeIndexRef.current) {
        activeIndexRef.current = activeIndex;
        ticksRef.current.forEach((tick, index) => {
          if (!tick) return;
          tick.dataset.state =
            index < activeIndex ? "filled" : index === activeIndex ? "current" : "empty";
        });
      }

      const shouldHide = clamped <= 0.01 || clamped >= 0.99;
      if (shouldHide !== hiddenRef.current) {
        hiddenRef.current = shouldHide;
        setHidden(shouldHide);
      }

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        hiddenRef.current = true;
        setHidden(true);
      }, 300);
    };

    lenis.on("scroll", handleScroll);

    return () => {
      lenis.off("scroll", handleScroll);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [lenis]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed top-[50svh] right-[2%] -translate-y-1/2 transition-opacity duration-500",
        EASE_OUT_EXPO,
        hidden ? "opacity-0" : "opacity-100"
      )}
    >
      <div className="h-37.5 w-1.5 overflow-hidden rounded-full bg-white/10 xl:hidden">
        <div ref={barRef} className="bg-primary w-full rounded-full" style={{ height: "0%" }} />
      </div>
      <div className="flex flex-col items-end max-xl:hidden" style={{ gap: TICK_GAP_PX }}>
        {Array.from({ length: TICK_COUNT }, (_, index) => (
          <span
            key={index}
            ref={(el) => {
              ticksRef.current[index] = el;
            }}
            data-state="empty"
            className={cn(
              "block h-0.5 bg-white/35 transition-[width,background-color] duration-300",
              EASE_OUT_EXPO,
              index % 4 === 0 ? "w-4" : "w-2.5",
              "data-[state=current]:bg-primary data-[state=filled]:bg-primary data-[state=current]:w-7"
            )}
          />
        ))}
      </div>
    </div>
  );
}
