"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

import { cn } from "@/src/lib/utils";

interface Props {
  id: string;
  children: React.ReactNode;
  className?: string;
  variant?: "list" | "chip" | "tile";
  disabled?: boolean;
}

const handleClasses =
  "focus-visible:outline-primary flex shrink-0 cursor-grab touch-none items-center justify-center text-white/30 transition-colors hover:text-white focus-visible:outline-2 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50";

export default function SortableItem({
  id,
  children,
  className,
  variant = "list",
  disabled = false,
}: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handle = (
    <button
      type="button"
      {...attributes}
      {...listeners}
      disabled={disabled}
      aria-label="Reorder item"
      className={cn(
        handleClasses,
        variant === "chip" && "self-stretch rounded-l-md pr-1 pl-2",
        variant === "list" && "mt-6 size-8 rounded-md",
        variant === "tile" &&
          "absolute top-1.5 left-1.5 z-10 size-7 rounded-md opacity-100 group-hover/tile:opacity-100 focus-visible:opacity-100 md:pointer-fine:opacity-0"
      )}
    >
      <GripVertical className="size-4" />
    </button>
  );

  if (variant === "tile") {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={cn(
          "group/tile relative flex flex-col rounded-xs border border-white/10 bg-black transition-colors hover:border-white/25",
          isDragging && "border-primary z-10 opacity-80",
          className
        )}
      >
        {handle}
        {children}
      </div>
    );
  }

  if (variant === "chip") {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={cn(
          "relative flex items-stretch rounded-md border border-white/10 bg-black transition-colors hover:border-white/25",
          isDragging && "border-primary z-10 opacity-80",
          className
        )}
      >
        {handle}
        {children}
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative flex items-start gap-3 bg-black",
        isDragging && "z-10 opacity-80",
        className
      )}
    >
      {handle}
      {children}
    </div>
  );
}
