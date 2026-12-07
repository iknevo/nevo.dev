"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";
import { InputPassword } from "@/src/components/ui/input-password";
import { LoginFormSchema } from "@/src/definitions/auth-validations";
import AdminButton from "@/src/features/admin/shared/admin-button";
import { useForgetPassword } from "@/src/features/auth/api/use-forget-password";
import { useLogin } from "@/src/features/auth/api/use-login";
import { getSafeAdminRedirect } from "@/src/lib/safe-redirect";

import AuthCard from "./auth-card";

type FormValues = z.input<typeof LoginFormSchema>;

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginMutation = useLogin();
  const forgotPasswordMutation = useForgetPassword();
  const isLoggingIn = loginMutation.isPending || loginMutation.isSuccess;
  const isBusy = isLoggingIn || forgotPasswordMutation.isPending;

  const form = useForm<FormValues>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleSubmit = async (values: FormValues) => {
    try {
      await loginMutation.mutateAsync(values);
    } catch {
      return;
    }
    router.replace(getSafeAdminRedirect(searchParams.get("from")));
  };

  const handleForget = async () => {
    const isValid = await form.trigger("email");
    if (!isValid) {
      form.setFocus("email");
      return;
    }
    forgotPasswordMutation.mutate(
      { email: form.getValues("email") },
      { onSuccess: ({ message }) => toast.success(message) }
    );
  };

  return (
    <AuthCard title="Log in" description="Sign in to manage the site.">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-6" noValidate>
          <FormField
            name="email"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <div className="flex min-h-5 items-center justify-between">
                  <FormLabel>Email</FormLabel>
                  <FormMessage />
                </div>
                <FormControl>
                  <Input
                    {...field}
                    disabled={isBusy}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            name="password"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <div className="flex min-h-5 items-center justify-between">
                  <FormLabel>Password</FormLabel>
                  <FormMessage />
                </div>
                <FormControl>
                  <InputPassword {...field} disabled={isBusy} autoComplete="current-password" />
                </FormControl>
              </FormItem>
            )}
          />
          <button
            onClick={handleForget}
            type="button"
            disabled={isBusy}
            className="focus-visible:outline-primary -mt-2 self-end font-mono text-sm text-white/50 decoration-1 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
          >
            {forgotPasswordMutation.isPending ? "Sending link..." : "Forgot password?"}
          </button>
          <AdminButton type="submit" disabled={isBusy} className="w-full">
            {isLoggingIn ? "Logging in..." : "Log in"}
          </AdminButton>
        </form>
      </Form>
    </AuthCard>
  );
}
