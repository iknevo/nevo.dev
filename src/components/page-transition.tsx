"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";

import { preloaderWillPlay } from "@/src/components/preloader";

gsap.registerPlugin(useGSAP);

let hasHydrated = false;

type Props = {
  children: React.ReactNode;
  skipWhenPreloading?: boolean;
};

export default function PageTransition({ children, skipWhenPreloading = false }: Props) {
  const scope = useRef<HTMLDivElement>(null);
  const skipRef = useRef<boolean | null>(null);
  const [coverOnMount] = useState(() => hasHydrated);

  useEffect(() => {
    hasHydrated = true;
  }, []);

  useGSAP(
    () => {
      skipRef.current ??= !coverOnMount || (skipWhenPreloading && preloaderWillPlay());
      if (skipRef.current) {
        gsap.set(".page-transition", { y: 0, yPercent: -100 });
        return;
      }

      const timeline = gsap.timeline();

      timeline
        .to(".page-transition--inner", {
          yPercent: 0,
          duration: 0.2,
        })
        .to(".page-transition--inner", {
          yPercent: -100,
          duration: 0.2,
        })
        .to(".page-transition", {
          yPercent: -100,
        });
    },
    { scope }
  );

  return (
    <div ref={scope}>
      <div
        className="page-transition fixed inset-0 z-[9999999] overflow-hidden bg-black"
        style={coverOnMount ? undefined : { transform: "translateY(-100%)" }}
      >
        <div className="page-transition--inner bg-primary-dark absolute inset-0 translate-y-full" />
      </div>
      {children}
    </div>
  );
}
