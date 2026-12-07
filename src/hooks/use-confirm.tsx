import { type ReactNode, useCallback, useRef, useState } from "react";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/components/ui/alert-dialog";
import AdminButton from "@/src/features/admin/shared/admin-button";

type Options = {
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
};

export function useConfirm(): [ReactNode, (options: Options) => Promise<boolean>] {
  const [options, setOptions] = useState<Options | null>(null);
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((next: Options) => {
    resolveRef.current?.(false);
    setOptions(next);
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const settle = (value: boolean) => {
    resolveRef.current?.(value);
    resolveRef.current = null;
    setOptions(null);
  };

  const confirmDialog = (
    <AlertDialog open={!!options} onOpenChange={(open) => !open && settle(false)}>
      <AlertDialogContent className="dark gap-6 border-white/10 bg-black p-6 sm:max-w-sm">
        <AlertDialogHeader className="gap-2 text-left">
          <AlertDialogTitle className="font-anton text-2xl leading-[1.05] font-normal break-words uppercase">
            {options?.title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-white/60">
            {options?.message}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row items-center justify-end gap-1 border-t border-white/10 pt-4">
          <AdminButton variant="quiet" size="sm" onClick={() => settle(false)}>
            Cancel
          </AdminButton>
          <AdminButton
            size="sm"
            onClick={() => settle(true)}
            className={options?.destructive === false ? undefined : "bg-red-600"}
          >
            {options?.confirmLabel ?? "Confirm"}
          </AdminButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return [confirmDialog, confirm];
}
