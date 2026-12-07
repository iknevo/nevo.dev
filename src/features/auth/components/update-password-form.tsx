"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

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
import { PasswordUpdateSchema } from "@/src/definitions/auth-validations";
import AdminButton from "@/src/features/admin/shared/admin-button";
import AdminSection from "@/src/features/admin/shared/admin-section";
import { useMe } from "@/src/features/auth/api/use-me";
import { useUpdatePassword } from "@/src/features/auth/api/use-update-password";

type FormValues = z.input<typeof PasswordUpdateSchema>;
export default function UpdatePasswordForm() {
  const meQuery = useMe();
  const updateMutation = useUpdatePassword();
  const { isPending } = updateMutation;

  const form = useForm<FormValues>({
    resolver: zodResolver(PasswordUpdateSchema),
    defaultValues: {
      passwordCurrent: "",
      password: "",
      passwordConfirm: "",
    },
  });
  const { isDirty } = form.formState;
  const handleSubmit = async (values: FormValues) => {
    try {
      const { message } = await updateMutation.mutateAsync(values);
      toast.success(message);
      form.reset();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Couldn't update the password.";
      if (/current password/i.test(message)) {
        form.setError("passwordCurrent", { message }, { shouldFocus: true });
      } else {
        toast.error(message);
      }
    }
  };

  const passwordChangedAt = meQuery.data?.user.passwordChangedAt;

  const lastChanged = meQuery.isLoading
    ? null
    : meQuery.isError
      ? null
      : passwordChangedAt
        ? `Last changed ${format(new Date(passwordChangedAt), "dd MMM yyyy, hh:mm a")}`
        : "Not changed since the account was created.";

  return (
    <AdminSection title="Password">
      <div className="space-y-10">
        <div
          className="flex min-h-5 items-center gap-3 font-mono text-sm text-white/50"
          aria-live="polite"
        >
          {meQuery.isError ? (
            <>
              Couldn&apos;t load account details.
              <button
                type="button"
                onClick={() => meQuery.refetch()}
                className="focus-visible:outline-primary text-white/70 decoration-1 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                Try again
              </button>
            </>
          ) : (
            lastChanged
          )}
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
            <div className="grid gap-6 md:grid-cols-3">
              <FormField
                name="passwordCurrent"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current password</FormLabel>
                    <FormControl>
                      <InputPassword
                        {...field}
                        disabled={isPending}
                        autoComplete="current-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="password"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New password</FormLabel>
                    <FormControl>
                      <InputPassword {...field} disabled={isPending} autoComplete="new-password" />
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
                      <InputPassword {...field} disabled={isPending} autoComplete="new-password" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-white/10 pt-6">
              <AdminButton
                variant="quiet"
                onClick={() => form.reset()}
                disabled={isPending || !isDirty}
              >
                Reset
              </AdminButton>
              <AdminButton type="submit" disabled={isPending || !isDirty}>
                {isPending ? "Saving..." : "Update password"}
              </AdminButton>
            </div>
          </form>
        </Form>
      </div>
    </AdminSection>
  );
}
