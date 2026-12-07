"use client";

import { X } from "lucide-react";
import type { Ref } from "react";

import { formatBytes } from "@/src/definitions/upload";

import FileDropzone from "./file-dropzone";
import ImagePreviewModal from "./image-preview-modal";
import { useObjectUrl } from "./use-object-url";

type Props = {
  value: string | File;
  onChange: (file: File) => void;
  onError: (message: string) => void;
  onRemove?: () => void;
  disabled?: boolean;
  id?: string;
  name?: string;
  ref?: Ref<HTMLInputElement>;
  onBlur?: () => void;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

export default function ImageField({
  value,
  onChange,
  onError,
  onRemove,
  disabled,
  ref,
  ...inputProps
}: Props) {
  const hasImage = !!useObjectUrl(value);
  const detail =
    value instanceof File
      ? `${value.name} · ${formatBytes(value.size)}`
      : hasImage
        ? "Current image"
        : null;

  return (
    <div className="space-y-2">
      <FileDropzone
        accept="image/*"
        label={hasImage ? "Drop a new image or" : "Drop an image or"}
        onFile={onChange}
        onError={onError}
        disabled={disabled}
        inputRef={ref}
        {...inputProps}
      />
      {detail && (
        <div className="flex items-center gap-1">
          <p className="min-w-0 flex-1 truncate font-mono text-xs text-white/40">{detail}</p>
          <ImagePreviewModal value={value} fit="contain" disabled={disabled} />
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              aria-label="Remove image"
              className="focus-visible:outline-primary flex size-8 shrink-0 items-center justify-center rounded-md text-white/50 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-40"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
