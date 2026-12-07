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
      <AlertDialogContent className="dark gap-8 border-white/10 bg-black p-6 sm:max-w-md sm:p-8">
        <AlertDialogHeader className="gap-3">
          <AlertDialogTitle className="font-anton text-3xl leading-[1.05] font-normal break-words uppercase">
            {options?.title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-base text-white/60">
            {options?.message}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="items-center gap-2 border-t border-white/10 pt-6">
          <AdminButton variant="quiet" onClick={() => settle(false)}>
            Cancel
          </AdminButton>
          <AdminButton
            onClick={() => settle(true)}
            className={options?.destructive === false ? undefined : "bg-destructive"}
          >
            {options?.confirmLabel ?? "Confirm"}
          </AdminButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return [confirmDialog, confirm];
}
