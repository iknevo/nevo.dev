"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

interface Props {
  modal: { active: boolean; index: number };
  projects: { _id: string; thumbnail: string }[];
  label?: string;
}

const GAP = 48;

export default function ProjectImageModal({ modal, projects, label = "View" }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const card = cardRef.current;
    const blob = blobRef.current;
    const area = card?.offsetParent;
    if (!card || !blob || !(area instanceof HTMLElement)) return;

    gsap.set(card, { yPercent: -50, scale: 0 });
    gsap.set(blob, { xPercent: -50, yPercent: -50, scale: 0 });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cardX = gsap.quickTo(card, "x", { duration: reduced ? 0 : 0.8, ease: "power3" });
    const cardY = gsap.quickTo(card, "y", { duration: reduced ? 0 : 0.8, ease: "power3" });
    const blobX = gsap.quickTo(blob, "x", { duration: reduced ? 0 : 0.45, ease: "power3" });
    const blobY = gsap.quickTo(blob, "y", { duration: reduced ? 0 : 0.45, ease: "power3" });

    let snap = true;
    let park: gsap.core.Tween | null = null;
    let pointer: { x: number; y: number } | null = null;

    const place = (clientX: number, clientY: number) => {
      const bounds = area.getBoundingClientRect();
      const x = clientX - bounds.left;
      const y = clientY - bounds.top;
      const width = card.offsetWidth;
      const left = x + GAP + width <= bounds.width ? x + GAP : x - GAP - width;

      if (snap) {
        gsap.set(card, { x: left, y });
        gsap.set(blob, { x, y });
        snap = false;
      }
      cardX(left);
      cardY(y);
      blobX(x);
      blobY(y);
    };

    const move = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      place(event.clientX, event.clientY);
    };

    const scroll = () => {
      if (pointer) place(pointer.x, pointer.y);
    };

    const enter = (event: PointerEvent) => {
      park?.kill();
      snap = true;
      move(event);
    };

    const leave = () => {
      pointer = null;
      park?.kill();
      park = gsap.delayedCall(0.45, () => {
        cardX(0);
        cardY(0);
        blobX(0);
        blobY(0);
      });
    };

    area.addEventListener("pointerenter", enter);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      park?.kill();
      area.removeEventListener("pointerenter", enter);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  });

  useGSAP(
    () => {
      gsap.to([cardRef.current, blobRef.current], {
        scale: modal.active ? 1 : 0,
        duration: 0.4,
        ease: modal.active ? "power3.out" : "power2.inOut",
        overwrite: "auto",
      });
    },
    { dependencies: [modal.active] }
  );

  return (
    <div aria-hidden="true" className="pointer-events-none">
      <div
        ref={cardRef}
        className="absolute top-0 left-0 z-40 aspect-video w-[min(26rem,32vw)] overflow-hidden rounded-xl border border-white/15 bg-black shadow-[0_30px_60px_-20px_rgb(0_0_0/0.9)]"
      >
        <div
          className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none"
          style={{ transform: `translateY(${modal.index * -100}%)` }}
        >
          {projects.map((project, i) => (
            <div
              key={project._id}
              className="absolute inset-x-0 h-full"
              style={{ top: `${i * 100}%` }}
            >
              <Image
                src={project.thumbnail}
                fill
                sizes="96px"
                alt=""
                className="scale-125 object-cover opacity-50 blur-xl"
              />
              <Image src={project.thumbnail} fill sizes="416px" alt="" className="object-contain" />
            </div>
          ))}
        </div>
      </div>
      <div
        ref={blobRef}
        className="bg-primary absolute top-0 left-0 z-50 flex size-20 items-center justify-center rounded-full text-sm font-medium text-black"
      >
        {label}
      </div>
    </div>
  );
}
