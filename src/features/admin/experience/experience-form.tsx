import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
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
import { Label } from "@/src/components/ui/label";
import { Switch } from "@/src/components/ui/switch";
import { expFormValues, experienceSchema } from "@/src/definitions/experience-validations";
import FormSection from "@/src/features/admin/shared/form-section";
import VisibilityField from "@/src/features/admin/shared/visibility-field";

import MonthYearField from "./month-year-field";

type Props = {
  formId: string;
  defaultValues: expFormValues;
  onSubmit: (values: expFormValues) => unknown;
  onDirtyChange?: (isDirty: boolean) => void;
  disabled?: boolean;
};

export default function ExperienceForm({
  formId,
  defaultValues,
  onSubmit,
  onDirtyChange,
  disabled,
}: Props) {
  const form = useForm<expFormValues>({
    resolver: zodResolver(experienceSchema),
    defaultValues,
  });
  const { isDirty } = form.formState;
  const [isCurrentRole, setIsCurrentRole] = useState(
    defaultValues.endDate.toLowerCase() === "present"
  );

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const setCurrentRole = (current: boolean) => {
    setIsCurrentRole(current);
    form.setValue("endDate", current ? "Present" : "", {
      shouldDirty: true,
      shouldValidate: current,
    });
  };

  return (
    <Form {...form}>
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="space-y-8" noValidate>
        <FormSection title="Role">
          <FormField
            name="title"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={disabled}
                    placeholder="e.g. Full-Stack Developer · Full time"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="company"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Company</FormLabel>
                <FormControl>
                  <Input {...field} disabled={disabled} placeholder="e.g. Google" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </FormSection>

        <FormSection title="Timeline">
          <FormField
            name="startDate"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start date</FormLabel>
                <FormControl>
                  <MonthYearField
                    label="Start date"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    disabled={disabled}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="endDate"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between gap-4">
                  <FormLabel>End date</FormLabel>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="experience-current-switch" className="text-xs">
                      I work here now
                    </Label>
                    <Switch
                      id="experience-current-switch"
                      size="sm"
                      checked={isCurrentRole}
                      onCheckedChange={setCurrentRole}
                      disabled={disabled}
                    />
                  </div>
                </div>
                {isCurrentRole ? (
                  <p className="flex h-9 items-center rounded-md border border-dashed border-white/10 px-3 text-white/50">
                    Present
                  </p>
                ) : (
                  <FormControl>
                    <MonthYearField
                      label="End date"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      ref={field.ref}
                      disabled={disabled}
                    />
                  </FormControl>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
        </FormSection>

        <Controller
          name="hide"
          control={form.control}
          render={({ field }) => (
            <VisibilityField
              id="experience-visibility"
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
