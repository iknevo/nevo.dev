"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { ButtonFill, buttonClasses } from "@/src/components/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { InputPassword } from "@/src/components/ui/input-password";
import { PasswordResetSchema } from "@/src/definitions/auth-validations";
import AdminButton from "@/src/features/admin/shared/admin-button";
import { useResetPassword } from "@/src/features/auth/api/use-reset-password";
import { ApiError } from "@/src/lib/api-error";

import AuthCard from "./auth-card";

type FormValues = z.input<typeof PasswordResetSchema>;
type Props = {
  token: string;
};

export default function ResetPasswordForm({ token }: Props) {
  const router = useRouter();
  const resetMutation = useResetPassword(token);
  const isBusy = resetMutation.isPending || resetMutation.isSuccess;
  const linkExpired = resetMutation.error instanceof ApiError && resetMutation.error.status === 410;

  const form = useForm<FormValues>({
    resolver: zodResolver(PasswordResetSchema),
    defaultValues: {
      password: "",
      passwordConfirm: "",
    },
  });

  const handleSubmit = async (values: FormValues) => {
    try {
      const { message } = await resetMutation.mutateAsync(values);
      toast.success(message);
      router.replace("/admin");
    } catch {}
  };

  if (linkExpired) {
    return (
      <AuthCard title="Link expired" description={resetMutation.error?.message}>
        <Link
          href="/auth/login"
          className={buttonClasses(
            "primary",
            "focus-visible:outline-primary w-full rounded-md px-6 py-3 text-base font-semibold text-white transition-colors duration-500 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-lg"
          )}
        >
          <ButtonFill />
          <span className="z-1">Back to log in</span>
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Set a new password" description="Choose a new password for your account.">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-6" noValidate>
          <FormField
            name="password"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>New password</FormLabel>
                <FormControl>
                  <InputPassword
                    {...field}
                    disabled={isBusy}
                    placeholder="New password"
                    autoComplete="new-password"
                  />
                </FormControl>
                <FormDescription className="font-mono text-xs text-white/40">
                  At least 8 characters.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="passwordConfirm"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm new password</FormLabel>
                <FormControl>
                  <InputPassword
                    {...field}
                    disabled={isBusy}
                    placeholder="Repeat the new password"
                    autoComplete="new-password"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {resetMutation.isError && (
            <p className="text-destructive text-sm" role="alert">
              {resetMutation.error.message}
            </p>
          )}
          <AdminButton type="submit" disabled={isBusy} className="mt-2 w-full">
            {isBusy ? "Saving..." : "Save new password"}
          </AdminButton>
        </form>
      </Form>
    </AuthCard>
  );
}
