import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { STACK_TYPE_OPTIONS } from "@/src/config/constants";
import { stackFormValues, stackSchema } from "@/src/definitions/stack-validations";
import ImageField from "@/src/features/admin/shared/image-field";
import VisibilityField from "@/src/features/admin/shared/visibility-field";

type Props = {
  formId: string;
  defaultValues: stackFormValues;
  onSubmit: (values: stackFormValues) => unknown;
  onDirtyChange?: (isDirty: boolean) => void;
  disabled?: boolean;
};

export default function StackForm({
  formId,
  defaultValues,
  onSubmit,
  onDirtyChange,
  disabled,
}: Props) {
  const form = useForm<stackFormValues>({
    resolver: zodResolver(stackSchema),
    defaultValues,
  });
  const { isDirty } = form.formState;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  return (
    <Form {...form}>
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <FormField
          name="name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} disabled={disabled} placeholder="e.g. TypeScript" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="type"
          control={form.control}
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                disabled={disabled}
              >
                <FormControl>
                  <SelectTrigger className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {STACK_TYPE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="icon"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Icon</FormLabel>
              <FormControl>
                <ImageField
                  value={field.value}
                  onChange={(file) => {
                    form.clearErrors("icon");
                    field.onChange(file);
                  }}
                  onError={(message) => form.setError("icon", { message })}
                  name={field.name}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  disabled={disabled}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Controller
          name="hide"
          control={form.control}
          render={({ field }) => (
            <VisibilityField
              id="stack-visibility"
              hidden={field.value}
              onHiddenChange={field.onChange}
              disabled={disabled}
            />
          )}
        />
      </form>
    </Form>
  );
}
