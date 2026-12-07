import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, XIcon } from "lucide-react";
import { useEffect } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";

import { Field, FieldError } from "@/src/components/ui/field";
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
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/src/components/ui/input-group";
import { Textarea } from "@/src/components/ui/textarea";
import { projectFormValues, projectSchema } from "@/src/definitions/projects-validations";
import AdminButton from "@/src/features/admin/shared/admin-button";
import FormSection from "@/src/features/admin/shared/form-section";
import ImageField from "@/src/features/admin/shared/image-field";
import VisibilityField from "@/src/features/admin/shared/visibility-field";

import SkillsSelect from "./skills-select";

type Props = {
  formId: string;
  defaultValues: projectFormValues;
  onSubmit: (values: projectFormValues) => unknown;
  onDirtyChange?: (isDirty: boolean) => void;
  disabled?: boolean;
};

export default function ProjectForm({
  formId,
  defaultValues,
  onSubmit,
  onDirtyChange,
  disabled,
}: Props) {
  const form = useForm<projectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues,
  });
  const { isDirty } = form.formState;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  return (
    <Form {...form}>
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="space-y-8" noValidate>
        <FormSection title="Details">
          <FormField
            name="name"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input {...field} disabled={disabled} placeholder="e.g. My Awesome Project" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="year"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={disabled}
                    inputMode="numeric"
                    placeholder={new Date().getFullYear().toString()}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="description"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    rows={4}
                    disabled={disabled}
                    placeholder="What is this project about?"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </FormSection>

        <FormSection title="Links & media">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              name="liveUrl"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Live URL</FormLabel>
                  <FormControl>
                    <Input {...field} type="url" disabled={disabled} placeholder="https://" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="sourceCode"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Repo URL</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="url"
                      disabled={disabled}
                      placeholder="https://github.com/…"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            name="thumbnail"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Thumbnail</FormLabel>
                <FormControl>
                  <ImageField
                    value={field.value}
                    onChange={(file) => {
                      form.clearErrors("thumbnail");
                      field.onChange(file);
                    }}
                    onError={(message) => form.setError("thumbnail", { message })}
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
        </FormSection>

        <FormSection title="Features">
          <ListField
            form={form}
            name="features"
            itemLabel="feature"
            placeholder="e.g. Real-time collaboration"
            addLabel="Add feature"
            disabled={disabled}
          />
        </FormSection>

        <FormSection title="Tech stack">
          <FormField
            name="techStack"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <SkillsSelect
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
        </FormSection>

        <Controller
          name="hide"
          control={form.control}
          render={({ field }) => (
            <VisibilityField
              id="project-visibility"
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

type ListFieldProps = {
  form: ReturnType<typeof useForm<projectFormValues>>;
  name: "features";
  itemLabel: string;
  placeholder: string;
  addLabel: string;
  disabled?: boolean;
};

function ListField({ form, name, itemLabel, placeholder, addLabel, disabled }: ListFieldProps) {
  const { fields, append, remove } = useFieldArray({ name, control: form.control });
  const rootError = form.formState.errors[name]?.root ?? form.formState.errors[name];

  return (
    <div className="space-y-3">
      {fields.map((item, index) => (
        <Controller
          key={item.id}
          name={`${name}.${index}.item`}
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-1.5">
              <InputGroup>
                <InputGroupInput
                  {...field}
                  id={`project-${name}-${index}`}
                  aria-label={`${itemLabel} ${index + 1}`}
                  aria-invalid={fieldState.invalid}
                  placeholder={placeholder}
                  disabled={disabled}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    if (index < fields.length - 1) {
                      form.setFocus(`${name}.${index + 1}.item`);
                    } else if (field.value.trim()) {
                      append({ item: "" });
                    }
                  }}
                />
                {fields.length > 1 && (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => remove(index)}
                      disabled={disabled}
                      aria-label={`Remove ${itemLabel} ${index + 1}`}
                    >
                      <XIcon />
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      ))}
      <AdminButton
        variant="quiet"
        disabled={disabled}
        onClick={() => append({ item: "" })}
        className="-ml-3"
      >
        <Plus />
        {addLabel}
      </AdminButton>
      {rootError && "message" in rootError && typeof rootError.message === "string" && (
        <FieldError errors={[{ message: rootError.message }]} />
      )}
    </div>
  );
}
