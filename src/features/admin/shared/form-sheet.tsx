"use client";

import { Loader2, Trash, XIcon } from "lucide-react";
import type { ReactNode } from "react";

import { LoaderSmall } from "@/src/components/loader-small";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/src/components/ui/sheet";
import { useConfirm } from "@/src/hooks/use-confirm";
import { cn } from "@/src/lib/utils";

import AdminButton from "./admin-button";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  formId: string;
  submitLabel: string;
  isPending?: boolean;
  isSaving?: boolean;
  isDeleting?: boolean;
  isDirty?: boolean;
  submitDisabled?: boolean;
  onDelete?: () => void;
  deleteLabel?: string;
  size?: "md" | "lg";
  children: ReactNode;
};

export default function FormSheet({
  open,
  onClose,
  title,
  description,
  formId,
  submitLabel,
  isPending = false,
  isSaving = false,
  isDeleting = false,
  isDirty = false,
  submitDisabled = false,
  onDelete,
  deleteLabel = "Delete",
  size = "md",
  children,
}: Props) {
  const [confirmDialog, confirm] = useConfirm();
  const busy = isPending || isSaving || isDeleting;

  const requestClose = async () => {
    if (busy) return;
    if (isDirty) {
      const ok = await confirm({
        title: "Discard changes?",
        message: "You have unsaved changes. They'll be lost if you close this panel.",
        confirmLabel: "Discard",
      });
      if (!ok) return;
    }
    onClose();
  };

  return (
    <>
      {confirmDialog}
      <Sheet open={open} onOpenChange={(next) => !next && requestClose()}>
        <SheetContent
          showCloseButton={false}
          className={cn(
            "dark gap-0 overflow-hidden border-white/10 p-0 sm:max-w-lg",
            size === "lg" && "md:max-w-xl"
          )}
        >
          <SheetHeader className="flex-row items-start justify-between gap-4 px-6 pt-8 pb-6 md:px-8">
            <div className="min-w-0 space-y-3">
              <SheetTitle className="font-anton text-4xl leading-[0.95] font-normal break-words uppercase">
                {title}
              </SheetTitle>
              {description && (
                <SheetDescription className="truncate font-mono text-sm text-white/50">
                  {description}
                </SheetDescription>
              )}
            </div>
            <button
              type="button"
              aria-label="Close"
              disabled={busy}
              onClick={requestClose}
              className="hover:border-primary hover:bg-primary focus-visible:outline-primary flex size-10 shrink-0 items-center justify-center rounded-full border border-white/25 transition-colors duration-300 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-40"
            >
              <XIcon className="size-4" />
            </button>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto overscroll-contain border-t border-white/10 px-6 py-8 [counter-reset:form-section] md:px-8">
            {children}
          </div>

          <div className="bg-background flex items-center gap-2 border-t border-white/10 px-6 py-4 md:px-8">
            {onDelete && (
              <button
                type="button"
                disabled={busy}
                onClick={onDelete}
                aria-label={isDeleting ? "Deleting..." : deleteLabel}
                title={deleteLabel}
                className="text-destructive/80 hover:border-destructive hover:bg-destructive focus-visible:outline-primary flex size-10 shrink-0 items-center justify-center rounded-full border border-white/15 transition-colors duration-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-40"
              >
                {isDeleting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Trash className="size-4" />
                )}
              </button>
            )}
            <div className="ml-auto flex items-center gap-2">
              <AdminButton
                variant="quiet"
                disabled={busy}
                onClick={requestClose}
                className="max-sm:hidden"
              >
                Cancel
              </AdminButton>
              <AdminButton type="submit" form={formId} disabled={busy || submitDisabled}>
                {isSaving ? "Saving..." : submitLabel}
              </AdminButton>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

export function FormSheetLoading() {
  return (
    <div className="flex h-40 items-center justify-center" aria-label="Loading">
      <LoaderSmall />
    </div>
  );
}

export function FormSheetError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 border-y border-white/10 py-6">
      <p className="text-white/60">{message}</p>
      <AdminButton variant="quiet" onClick={onRetry} className="-ml-3">
        Try again
      </AdminButton>
    </div>
  );
}
