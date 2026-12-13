"use client";

import { Tooltip as TooltipPrimitive } from "radix-ui";
import * as React from "react";

import { cn } from "@/src/lib/utils";

const HoverGuardContext = React.createContext<((hovering: boolean) => void) | null>(null);

function TooltipProvider({
  delayDuration = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  );
}

function Tooltip({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  const hoveringRef = React.useRef(false);
  const setHovering = React.useCallback((hovering: boolean) => {
    hoveringRef.current = hovering;
  }, []);
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const controlled = openProp !== undefined;

  const handleOpenChange = (next: boolean) => {
    if (!next && hoveringRef.current) return;
    if (!controlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  return (
    <HoverGuardContext.Provider value={setHovering}>
      <TooltipPrimitive.Root
        data-slot="tooltip"
        open={controlled ? openProp : uncontrolledOpen}
        onOpenChange={controlled ? onOpenChange : handleOpenChange}
        {...props}
      />
    </HoverGuardContext.Provider>
  );
}

function TooltipTrigger({
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  const setHovering = React.useContext(HoverGuardContext);

  return (
    <TooltipPrimitive.Trigger
      data-slot="tooltip-trigger"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovering?.(true);
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        setHovering?.(false);
        onPointerLeave?.(event);
      }}
      onPointerDown={(event) => {
        setHovering?.(false);
        onPointerDown?.(event);
      }}
      {...props}
    />
  );
}

function TooltipContent({
  className,
  arrowClassName,
  sideOffset = 6,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content> & { arrowClassName?: string }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "animate-in fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 z-50 w-fit origin-(--radix-tooltip-content-transform-origin) rounded-sm border border-white/10 bg-neutral-900 px-2.5 py-1 font-mono text-xs text-balance text-white shadow-[0_8px_24px_rgb(0_0_0/0.5)]",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow
          className={cn("z-50 fill-neutral-900", arrowClassName)}
          width={10}
          height={5}
        />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
