"use client";

import { useEffect, useRef, useState } from "react";

const TARGETS =
  "a:not(.no-cursor, .no-cursor *), button:not(.no-cursor, .no-cursor *):not(:disabled)";
const NATIVE_ZONES = [
  'input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"], [type="submit"], [type="reset"], [type="color"], [type="file"], [type="hidden"])',
  "textarea",
  '[contenteditable]:not([contenteditable="false"])',
  ".cm-editor",
  ".cursor-grab",
  ".cursor-grabbing",
].join(", ");
const FRAME_PAD = 6;
const PRESSED_PAD = 2;
const IDLE_SIZE = 14;
const FOLLOW_SMOOTHING = 0.07;

type Box = { x: number; y: number; w: number; h: number; o: number };

function frameRect(target: HTMLElement) {
  const parts = target.querySelectorAll<HTMLElement>("[data-cursor-part]");
  if (parts.length === 0) return target.getBoundingClientRect();

  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  parts.forEach((part) => {
    const rect = part.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    if (Number(getComputedStyle(part).opacity) < 0.5) return;
    left = Math.min(left, rect.left);
    top = Math.min(top, rect.top);
    right = Math.max(right, rect.right);
    bottom = Math.max(bottom, rect.bottom);
  });

  if (left === Infinity) return target.getBoundingClientRect();
  return { left, top, width: right - left, height: bottom - top };
}

export default function Cursor() {
  // null until we know the pointer type, so the cursor never mounts (and flashes) on touch devices.
  const [isTouchDevice, setIsTouchDevice] = useState<boolean | null>(null);

  useEffect(() => {
    const pointer = window.matchMedia("(pointer: coarse)");

    const update = () => setIsTouchDevice(pointer.matches);

    update();
    pointer.addEventListener("change", update);

    return () => pointer.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (isTouchDevice !== false) return;
    document.documentElement.classList.add("custom-cursor");
    return () => document.documentElement.classList.remove("custom-cursor");
  }, [isTouchDevice]);

  if (isTouchDevice !== false) {
    return null;
  }

  return <CursorLayer />;
}

function CursorLayer() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const dot = dotRef.current;
    const frame = frameRef.current;
    if (!root || !dot || !frame) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pointer: { x: number; y: number } | null = null;
    let target: HTMLElement | null = null;
    let pressed = false;
    const box: Box = { x: 0, y: 0, w: IDLE_SIZE, h: IDLE_SIZE, o: 0 };

    const findTarget = () => {
      if (!pointer) return null;
      const element = document.elementFromPoint(pointer.x, pointer.y);
      const native = Boolean(element?.closest(NATIVE_ZONES));
      root.toggleAttribute("data-native", native);
      if (native) return null;
      return element?.closest<HTMLElement>(TARGETS) ?? null;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const first = pointer === null;
      pointer = { x: event.clientX, y: event.clientY };
      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      target = findTarget();
      if (first) {
        box.x = pointer.x - IDLE_SIZE / 2;
        box.y = pointer.y - IDLE_SIZE / 2;
      }
      root.dataset.visible = "true";
    };

    const onScroll = () => {
      target = findTarget();
    };

    const onDown = () => {
      pressed = true;
      root.dataset.pressed = "true";
    };

    const onUp = () => {
      pressed = false;
      delete root.dataset.pressed;
    };

    const onLeave = () => {
      pointer = null;
      target = null;
      delete root.dataset.visible;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);

    let previous = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - previous) / 1000);
      previous = now;
      if (!pointer) return;

      const goal: Box = {
        x: pointer.x - IDLE_SIZE / 2,
        y: pointer.y - IDLE_SIZE / 2,
        w: IDLE_SIZE,
        h: IDLE_SIZE,
        o: 0,
      };

      if (target?.isConnected) {
        const rect = frameRect(target);
        const pad = pressed ? PRESSED_PAD : FRAME_PAD;
        goal.x = rect.left - pad;
        goal.y = rect.top - pad;
        goal.w = rect.width + pad * 2;
        goal.h = rect.height + pad * 2;
        goal.o = 1;
      }

      const ease = reduced ? 1 : 1 - Math.exp(-dt / FOLLOW_SMOOTHING);
      box.x += (goal.x - box.x) * ease;
      box.y += (goal.y - box.y) * ease;
      box.w += (goal.w - box.w) * ease;
      box.h += (goal.h - box.h) * ease;
      box.o += (goal.o - box.o) * Math.min(1, ease * 1.5);

      frame.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
      frame.style.width = `${box.w}px`;
      frame.style.height = `${box.h}px`;
      frame.style.opacity = box.o.toFixed(3);
      root.toggleAttribute("data-framed", goal.o === 1);
    });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="group/cursor pointer-events-none fixed inset-0 z-[2147483647] opacity-0 transition-opacity duration-200 data-native:opacity-0! data-visible:opacity-100 [.cursor-hidden_&]:opacity-0!"
    >
      <div ref={frameRef} className="absolute top-0 left-0 opacity-0 will-change-transform">
        <span className="border-primary absolute top-0 left-0 size-2 border-t-[1.5px] border-l-[1.5px]" />
        <span className="border-primary absolute top-0 right-0 size-2 border-t-[1.5px] border-r-[1.5px]" />
        <span className="border-primary absolute bottom-0 left-0 size-2 border-b-[1.5px] border-l-[1.5px]" />
        <span className="border-primary absolute right-0 bottom-0 size-2 border-r-[1.5px] border-b-[1.5px]" />
      </div>
      <div ref={dotRef} className="absolute top-0 left-0 will-change-transform">
        <span className="block size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_1.5px_rgb(0_0_0/0.85)] transition-[scale] duration-200 group-data-framed/cursor:scale-75 group-data-pressed/cursor:scale-50" />
      </div>
    </div>
  );
}
