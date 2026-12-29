"use client";

import { format, getDay, parseISO } from "date-fns";
import { ArrowUpRight, RotateCw } from "lucide-react";
import {
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";

import { refreshContributionCalendar } from "@/src/actions/github";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/src/components/ui/tooltip";
import type { ContributionCalendar, ContributionDay, ContributionLevel } from "@/src/lib/github";
import { cn } from "@/src/lib/utils";

const LEVELS: ContributionLevel[] = [
  "NONE",
  "FIRST_QUARTILE",
  "SECOND_QUARTILE",
  "THIRD_QUARTILE",
  "FOURTH_QUARTILE",
];

const LEVEL_COLORS = [
  "rgb(255 255 255 / 0.06)",
  "color-mix(in srgb, var(--color-primary) 30%, #000)",
  "color-mix(in srgb, var(--color-primary) 55%, #000)",
  "color-mix(in srgb, var(--color-primary) 80%, #000)",
  "var(--color-primary)",
];

const GLOW_ALPHA = [0, 0.25, 0.42, 0.6, 0.8];
const MIN_REFRESH_MS = 700;

type Props = {
  calendar: ContributionCalendar;
  username: string;
};

type Cell = {
  date: string;
  count: number;
  level: number;
  delay?: number;
  glow?: { alpha: number; duration: number; delay: number };
};

type Week = { label: string; cells: (Cell | null)[] };

type HoveredDay = Cell & { x: number; y: number; size: number };

function hash(value: string) {
  let result = 0;
  for (let i = 0; i < value.length; i++) result = (result * 31 + value.charCodeAt(i)) >>> 0;
  return result;
}

function buildWeeks(calendar: ContributionCalendar): Week[] {
  const days: ContributionDay[] = calendar.weeks.flatMap((week) => week.contributionDays);
  const active = days.filter((day) => day.contributionCount > 0);
  const step = active.length ? Math.min(26, Math.max(5, 2200 / active.length)) : 0;
  const order = new Map(active.map((day, index) => [day.date, index]));

  let previousMonth = -1;
  const weeks = calendar.weeks.map((week): Week => {
    const cells: (Cell | null)[] = Array(7).fill(null);
    let label = "";

    week.contributionDays.forEach((day) => {
      const date = parseISO(day.date);
      const level = LEVELS.indexOf(day.contributionLevel);
      const index = order.get(day.date);
      const seed = hash(day.date);
      cells[getDay(date)] = {
        date: day.date,
        count: day.contributionCount,
        level,
        delay: index === undefined ? undefined : Math.round(140 + index * step),
        glow:
          level >= 2 && seed % 11 === 0
            ? {
                alpha: GLOW_ALPHA[level],
                duration: 7000 + (seed % 7000),
                delay: (seed >>> 4) % 8000,
              }
            : undefined,
      };
    });

    const firstDay = week.contributionDays[0];
    if (firstDay && getDay(parseISO(firstDay.date)) === 0) {
      const month = parseISO(firstDay.date).getMonth();
      if (month !== previousMonth) {
        previousMonth = month;
        label = format(parseISO(firstDay.date), "MMM");
      }
    }

    return { label, cells };
  });

  return weeks.map((week, index) => (weeks[index + 1]?.label ? { ...week, label: "" } : week));
}

function describe(count: number) {
  if (count === 0) return "No contributions";
  return `${count} contribution${count === 1 ? "" : "s"}`;
}

export default function ContributionGraph({ calendar: initialCalendar, username }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [calendar, setCalendar] = useState(initialCalendar);
  const [cycle, setCycle] = useState(0);
  const [refreshing, startRefresh] = useTransition();
  const weeks = useMemo(() => buildWeeks(calendar), [calendar]);
  const [revealed, setRevealed] = useState(false);
  const [hovered, setHovered] = useState<HoveredDay | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setRevealed(true);
        observer.disconnect();
      },
      { threshold: 0.35 }
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller && window.matchMedia("(max-width: 767px)").matches) {
      scroller.scrollLeft = scroller.scrollWidth;
    }
  }, []);

  useEffect(() => {
    if (!hovered) return;
    const dismiss = (event: globalThis.PointerEvent) => {
      if (!scrollerRef.current?.contains(event.target as Node)) setHovered(null);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [hovered]);

  const refresh = () => {
    setHovered(null);
    startRefresh(async () => {
      const [next] = await Promise.all([
        refreshContributionCalendar(),
        new Promise((resolve) => setTimeout(resolve, MIN_REFRESH_MS)),
      ]);
      if (next) setCalendar(next);
      setCycle((value) => value + 1);
    });
  };

  const findCell = (date: string) => {
    for (const week of weeks) {
      const cell = week.cells.find((item) => item?.date === date);
      if (cell) return cell;
    }
    return null;
  };

  const handlePointerOver = (event: PointerEvent<HTMLDivElement>) => {
    const element = (event.target as HTMLElement).closest<HTMLElement>("[data-date]");
    if (!element) return;
    const cell = findCell(element.dataset.date!);
    if (!cell) return;
    const grid = gridRef.current?.getBoundingClientRect();
    if (!grid) return;
    const rect = element.getBoundingClientRect();
    setHovered({ ...cell, x: rect.left - grid.left, y: rect.top - grid.top, size: rect.width });
  };

  return (
    <div ref={rootRef} className="mx-auto mb-10 w-full max-w-3xl text-left">
      <div className="mb-2 flex items-center justify-between gap-4 font-mono text-xs text-white/55 tabular-nums md:text-[13px]">
        <p>
          <span className="hidden sm:inline">GitHub activity · </span>
          {calendar.totalContributions.toLocaleString("en-US")} contributions
        </p>
        <div className="flex items-center gap-4">
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noreferrer noopener"
            className="group hover:text-primary inline-flex items-center gap-0.5 transition-colors"
          >
            @{username}
            <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => {
                  if (!refreshing) refresh();
                }}
                aria-disabled={refreshing}
                aria-label="Refresh GitHub activity"
                className="group/refresh hover:text-primary focus-visible:outline-primary inline-flex items-center gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-wait aria-disabled:opacity-60"
              >
                <RotateCw
                  aria-hidden="true"
                  className={cn(
                    "size-3.5 transition-transform duration-500",
                    refreshing && "animate-spin"
                  )}
                />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">
              {refreshing ? "Refreshing…" : "Refresh Graph"}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div
        ref={scrollerRef}
        role="img"
        aria-label={`${calendar.totalContributions} GitHub contributions in the last year`}
        data-revealed={revealed}
        className="overflow-x-auto overflow-y-hidden pb-1 [scrollbar-width:none] max-md:[mask-image:linear-gradient(to_right,transparent,#000_2.5rem)] md:overflow-x-hidden [&::-webkit-scrollbar]:hidden"
        onPointerOver={handlePointerOver}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setHovered(null);
        }}
      >
        <div
          key={cycle}
          ref={gridRef}
          className={cn(
            "relative flex gap-1 pt-2 pr-5 transition-opacity duration-300",
            refreshing && "opacity-40"
          )}
        >
          {weeks.map((week, weekIndex) => (
            <div
              key={weekIndex}
              className="flex w-[0.6rem] flex-none flex-col gap-1 md:w-auto md:min-w-0 md:flex-1"
            >
              <span
                aria-hidden="true"
                className="block h-4 font-mono text-[10px] leading-4 whitespace-nowrap text-white/50"
              >
                {week.label}
              </span>
              {week.cells.map((cell, dayIndex) =>
                cell ? (
                  <div
                    key={cell.date}
                    data-date={cell.date}
                    className={cn(
                      "aspect-square w-full cursor-pointer rounded-[0.2rem] transition-shadow duration-150",
                      cell.level > 0 && "contrib-cell",
                      cell.glow && "contrib-shimmer",
                      hovered?.date === cell.date && "ring-1 ring-white/70"
                    )}
                    style={
                      {
                        backgroundColor: LEVEL_COLORS[cell.level],
                        animationDelay: cell.delay === undefined ? undefined : `${cell.delay}ms`,
                        "--glow-a": cell.glow?.alpha,
                        "--shimmer-dur": cell.glow ? `${cell.glow.duration}ms` : undefined,
                        "--shimmer-delay": cell.glow ? `${cell.glow.delay}ms` : undefined,
                      } as React.CSSProperties
                    }
                  />
                ) : (
                  <div key={`empty-${dayIndex}`} className="aspect-square w-full" />
                )
              )}
            </div>
          ))}

          <Tooltip open={hovered !== null}>
            <TooltipTrigger asChild>
              <span
                aria-hidden="true"
                tabIndex={-1}
                className="pointer-events-none absolute"
                style={{
                  left: hovered?.x ?? 0,
                  top: hovered?.y ?? 0,
                  width: hovered?.size ?? 0,
                  height: hovered?.size ?? 0,
                }}
              />
            </TooltipTrigger>
            {hovered && (
              <TooltipContent side="top" hideWhenDetached collisionPadding={12}>
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-[0.15rem] ring-1 ring-white/20"
                    style={{ backgroundColor: LEVEL_COLORS[hovered.level] }}
                  />
                  {describe(hovered.count)} · {format(parseISO(hovered.date), "MMM d")}
                </span>
              </TooltipContent>
            )}
          </Tooltip>
        </div>
      </div>

      <div
        className="mt-2 flex items-center justify-end gap-1 font-mono text-[10px] text-white/50"
        aria-hidden="true"
      >
        Less
        {LEVEL_COLORS.map((color) => (
          <span
            key={color}
            className="size-2.5 rounded-[0.15rem]"
            style={{ backgroundColor: color }}
          />
        ))}
        More
      </div>
    </div>
  );
}
