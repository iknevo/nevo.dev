"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const PRIMARY = [216, 78, 44] as const;
const SPACING = { mobile: 26, desktop: 34 };
const BASE_ALPHA = 0.08;
const BASE_RADIUS = 0.9;
const PEAK_ALPHA = 0.75;
const PEAK_RADIUS = 2;
const CURSOR_RADIUS = 140;
const HEAT_DECAY = 0.9;
const SPARK_COUNT = 3;
const SPARK_LIFE_S = 3.2;
const SPARK_PEAK = 0.45;
const SPARK_GAP_S = { min: 1.4, max: 3 };

type Spark = { index: number; born: number };

interface Props {
  subtle?: boolean;
}

export default function ParticleBackground({ subtle = false }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!root || !canvas || !ctx) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let dpr = 1;
      let width = 0;
      let height = 0;
      let spacing = SPACING.desktop;
      let cols = 0;
      let rows = 0;
      let originX = 0;
      let originY = 0;
      let heat = new Float32Array(0);
      let base: HTMLCanvasElement | null = null;
      let pointer: { x: number; y: number } | null = null;
      let sparks: Spark[] = [];
      let dirty = true;

      const dotX = (index: number) => originX + (index % cols) * spacing;
      const dotY = (index: number) => originY + Math.floor(index / cols) * spacing;

      const buildBase = () => {
        base = document.createElement("canvas");
        base.width = canvas.width;
        base.height = canvas.height;
        const layer = base.getContext("2d");
        if (!layer) return;
        layer.scale(dpr, dpr);
        layer.fillStyle = `rgba(255,255,255,${BASE_ALPHA})`;
        layer.beginPath();
        for (let i = 0; i < cols * rows; i++) {
          const x = dotX(i);
          const y = dotY(i);
          layer.moveTo(x + BASE_RADIUS, y);
          layer.arc(x, y, BASE_RADIUS, 0, Math.PI * 2);
        }
        layer.fill();
      };

      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        spacing = width < 768 ? SPACING.mobile : SPACING.desktop;
        cols = Math.floor(width / spacing) + 1;
        rows = Math.floor(height / spacing) + 1;
        originX = (width - (cols - 1) * spacing) / 2;
        originY = (height - (rows - 1) * spacing) / 2;
        heat = new Float32Array(cols * rows);
        sparks = [];
        buildBase();
        dirty = true;
      };

      const drawBase = () => {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (base) ctx.drawImage(base, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const drawDot = (index: number, glow: number, warmth: number) => {
        const r = Math.round(255 + (PRIMARY[0] - 255) * warmth);
        const g = Math.round(255 + (PRIMARY[1] - 255) * warmth);
        const b = Math.round(255 + (PRIMARY[2] - 255) * warmth);
        const alpha = BASE_ALPHA + (PEAK_ALPHA - BASE_ALPHA) * glow;
        const radius = BASE_RADIUS + (PEAK_RADIUS - BASE_RADIUS) * glow;
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.beginPath();
        ctx.arc(dotX(index), dotY(index), radius, 0, Math.PI * 2);
        ctx.fill();
      };

      resize();
      window.addEventListener("resize", resize);

      if (reduced) {
        drawBase();
        return () => window.removeEventListener("resize", resize);
      }

      const onMove = (event: PointerEvent) => {
        pointer = { x: event.clientX, y: event.clientY };
        dirty = true;
      };
      const onLeave = () => {
        pointer = null;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);

      let previous = performance.now();
      let nextSparkAt = previous / 1000 + 0.6;

      let frame = requestAnimationFrame(function tick(now) {
        frame = requestAnimationFrame(tick);
        const seconds = now / 1000;
        const dt = Math.min(0.1, (now - previous) / 1000);
        previous = now;

        if (seconds >= nextSparkAt && cols * rows > 0) {
          sparks.push({ index: Math.floor(Math.random() * cols * rows), born: seconds });
          if (sparks.length > SPARK_COUNT) sparks.shift();
          nextSparkAt =
            seconds + SPARK_GAP_S.min + Math.random() * (SPARK_GAP_S.max - SPARK_GAP_S.min);
        }
        sparks = sparks.filter((spark) => seconds - spark.born < SPARK_LIFE_S);

        if (pointer) {
          const minCol = Math.max(0, Math.floor((pointer.x - CURSOR_RADIUS - originX) / spacing));
          const maxCol = Math.min(
            cols - 1,
            Math.ceil((pointer.x + CURSOR_RADIUS - originX) / spacing)
          );
          const minRow = Math.max(0, Math.floor((pointer.y - CURSOR_RADIUS - originY) / spacing));
          const maxRow = Math.min(
            rows - 1,
            Math.ceil((pointer.y + CURSOR_RADIUS - originY) / spacing)
          );
          for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
              const index = row * cols + col;
              const distance = Math.hypot(dotX(index) - pointer.x, dotY(index) - pointer.y);
              if (distance >= CURSOR_RADIUS) continue;
              const falloff = 1 - (distance / CURSOR_RADIUS) ** 2;
              const strength = falloff * falloff;
              if (strength > heat[index]) heat[index] = strength;
            }
          }
        }

        let hot = false;
        const decay = Math.exp(-dt / HEAT_DECAY);
        for (let i = 0; i < heat.length; i++) {
          if (heat[i] < 0.01) {
            heat[i] = 0;
            continue;
          }
          heat[i] *= decay;
          hot = true;
        }

        if (!hot && sparks.length === 0 && !dirty) return;
        dirty = false;

        drawBase();

        for (const spark of sparks) {
          const life = (seconds - spark.born) / SPARK_LIFE_S;
          const glow = Math.sin(life * Math.PI) ** 2 * SPARK_PEAK;
          if (heat[spark.index] < glow) drawDot(spark.index, glow, 1);
        }

        for (let i = 0; i < heat.length; i++) {
          if (heat[i] > 0) drawDot(i, heat[i], Math.min(1, heat[i] * 2.2));
        }
      });

      const banner = document.querySelector<HTMLElement>("#banner");
      if (banner) {
        gsap.to(root, {
          opacity: 0.5,
          ease: "none",
          scrollTrigger: {
            trigger: banner,
            start: "bottom 90%",
            end: "bottom 45%",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
      }

      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
      };
    },
    { dependencies: [subtle] }
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      style={subtle ? { opacity: 0.6 } : undefined}
      className="pointer-events-none fixed inset-0 -z-10"
    >
      <div className="absolute inset-0 bg-[radial-gradient(60%_45%_at_78%_-5%,rgb(216_78_44/0.07),transparent_70%)]" />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_95%)]"
      />
    </div>
  );
}
