"use client";

import { XIcon } from "lucide-react";
import * as React from "react";
import { useState } from "react";

import { Badge } from "@/src/components/ui/badge";
import { Input } from "@/src/components/ui/input";

type InputTagsProps = Omit<React.ComponentPropsWithRef<"input">, "value" | "onChange"> & {
  value: string[];
  onChange: (value: string[]) => void;
};

export function InputTags({
  value,
  onChange,
  onBlur,
  className,
  disabled,
  ref,
  ...props
}: InputTagsProps) {
  const [tag, setTag] = useState("");

  const addTag = () => {
    const trimmed = tag.trim();
    if (!trimmed) return;

    const newDataPoints = new Set([...value, trimmed]);
    onChange(Array.from(newDataPoints));
    setTag("");
  };

  const removeTag = (tag: string) => {
    onChange(value.filter((item) => item !== tag));
  };

  return (
    <div className="space-y-2">
      <Input
        ref={ref}
        value={tag}
        disabled={disabled}
        onChange={(e) => setTag(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag();
          }
        }}
        onBlur={(e) => {
          addTag();
          onBlur?.(e);
        }}
        className={className}
        {...props}
      />

      {value.length > 0 && (
        <ul className="flex flex-wrap items-center gap-2">
          {value.map((item) => (
            <li key={item}>
              <Badge
                variant="secondary"
                className="gap-1.5 rounded-md py-1 pr-1.5 pl-2.5 text-sm font-normal"
              >
                <span>
                  <span className="text-primary">#</span>
                  {item}
                </span>
                <button
                  type="button"
                  aria-label={`Remove tag ${item}`}
                  disabled={disabled}
                  className="inline-flex size-4 items-center justify-center rounded-xs text-white/50 transition-colors hover:text-white disabled:pointer-events-none disabled:opacity-50"
                  onClick={() => removeTag(item)}
                >
                  <XIcon className="size-3" />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
