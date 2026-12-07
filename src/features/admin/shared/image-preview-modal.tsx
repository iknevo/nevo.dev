"use client";

import { ArrowUpRight, ImageUpscale } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/src/components/ui/tooltip";
import { formatBytes } from "@/src/definitions/upload";
import { cn } from "@/src/lib/utils";

import { useObjectUrl } from "./use-object-url";

type Props = {
  value: string | File;
  fit?: "cover" | "contain";
  disabled?: boolean;
  className?: string;
};

function nameFromUrl(url: string) {
  return url.split("?")[0].split("/").filter(Boolean).pop() ?? "";
}

export default function ImagePreviewModal({ value, fit = "cover", disabled, className }: Props) {
  const [open, setOpen] = useState(false);
  const isFile = value instanceof File;
  const src = useObjectUrl(value);

  if (!src) return null;

  const objectClassName = fit === "cover" ? "object-cover" : "object-contain";
  const alt = isFile ? value.name || "Selected image" : nameFromUrl(value) || "Current image";
  const detail = isFile
    ? `${value.name || "selected file"} · ${formatBytes(value.size)}`
    : nameFromUrl(value);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled}
              aria-label={`Preview ${alt}`}
              className={cn("text-white/50 hover:bg-transparent hover:text-white", className)}
            >
              <ImageUpscale />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Preview image</TooltipContent>
      </Tooltip>
      <DialogContent
        className="dark overflow-hidden rounded-lg border-white/10 bg-black p-2 sm:max-w-3xl"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        <DialogDescription className="sr-only">{detail}</DialogDescription>
        <div className="group relative h-[60vh] max-h-[80vh] w-full overflow-hidden">
          {isFile || src.startsWith("blob:") ? (
            // eslint-disable-next-line @next/next/no-img-element -- blob: object URLs are not handled by next/image
            <img
              src={src}
              alt={alt}
              className={cn("absolute inset-0 h-full w-full", objectClassName)}
            />
          ) : (
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(max-width: 639px) 100vw, 768px"
              className={objectClassName}
            />
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={src}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Open image in a new tab"
                className="hover:border-primary hover:bg-primary focus-visible:outline-primary absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white opacity-0 transition-all duration-300 group-hover:opacity-100 hover:text-black focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <ArrowUpRight className="size-4" />
              </a>
            </TooltipTrigger>
            <TooltipContent>Open image in a new tab</TooltipContent>
          </Tooltip>
        </div>
      </DialogContent>
    </Dialog>
  );
}
