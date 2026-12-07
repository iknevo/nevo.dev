import { zodResolver } from "@hookform/resolvers/zod";
import { Trash } from "lucide-react";
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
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
import { InputTags } from "@/src/components/ui/tags-input";
import { Textarea } from "@/src/components/ui/textarea";
import { BLOG_SOURCES, blogFormValues, blogSchema } from "@/src/definitions/blog-validation";
import AdminButton from "@/src/features/admin/shared/admin-button";
import FormSection from "@/src/features/admin/shared/form-section";
import ImageField from "@/src/features/admin/shared/image-field";
import VisibilityField from "@/src/features/admin/shared/visibility-field";
import Editor from "@/src/features/code-editor/editor";
import Preview from "@/src/features/code-editor/preview";
import { cn } from "@/src/lib/utils";

type Props = {
  id?: string;
  defaultValues: blogFormValues;
  onSubmit: (values: blogFormValues) => unknown;
  onDelete?: () => void;
  onDirtyChange?: (isDirty: boolean) => void;
  disabled?: boolean;
  isSaving?: boolean;
};

type Option<T extends string> = { value: T; label: string };

function UnderlineTabs<T extends string>({
  label,
  options,
  value,
  onChange,
  idPrefix,
  disabled,
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  idPrefix: string;
  disabled?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className="flex gap-6 font-mono text-sm">
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            id={`${idPrefix}-${option.value}-tab`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`${idPrefix}-${option.value}-panel`}
            tabIndex={selected ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "focus-visible:outline-primary -mb-px border-b py-3 whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:opacity-50",
              selected
                ? "border-primary text-white"
                : "border-transparent text-white/50 hover:text-white"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

const PUBLISH_OPTIONS: Option<"here" | "elsewhere">[] = [
  { value: "here", label: "Written here" },
  { value: "elsewhere", label: "Published elsewhere" },
];

const VIEW_OPTIONS: Option<"edit" | "preview">[] = [
  { value: "edit", label: "Edit" },
  { value: "preview", label: "Preview" },
];

export default function BlogForm({
  id,
  defaultValues,
  onSubmit,
  onDelete,
  onDirtyChange,
  disabled,
  isSaving,
}: Props) {
  const [doc, setDoc] = useState<string>(defaultValues.doc);
  const [publishedOn, setPublishedOn] = useState<"here" | "elsewhere">(
    defaultValues.externalUrl ? "elsewhere" : "here"
  );
  const [view, setView] = useState<"edit" | "preview">("edit");
  const form = useForm<blogFormValues>({
    resolver: zodResolver(blogSchema),
    defaultValues: defaultValues,
  });
  const { isDirty } = form.formState;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const handleChangeDoc = useCallback(
    (newDoc: string) => {
      setDoc(newDoc);
      form.setValue("doc", newDoc, {
        shouldDirty: true,
        shouldValidate: form.formState.isSubmitted,
      });
    },
    [form]
  );

  const changePublishedOn = (next: "here" | "elsewhere") => {
    setPublishedOn(next);
    if (next === "here") {
      form.setValue("externalUrl", "", { shouldDirty: true });
      form.setValue("source", "", { shouldDirty: true });
      form.clearErrors(["externalUrl", "source"]);
    } else {
      form.clearErrors("doc");
    }
  };

  const requireExternalUrl = () => {
    if (publishedOn !== "elsewhere" || form.getValues("externalUrl")) return false;
    form.setError("externalUrl", { message: "Enter the post's URL" }, { shouldFocus: true });
    return true;
  };

  const submit = (values: blogFormValues) => {
    if (requireExternalUrl()) return;
    return onSubmit(values);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(submit, requireExternalUrl)}
        className="space-y-12 [counter-reset:form-section]"
        noValidate
      >
        <FormSection title="Post">
          <FormField
            name="title"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input {...field} disabled={disabled} placeholder="e.g. First blog post" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="summary"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Summary</FormLabel>
                <FormControl>
                  <Textarea {...field} disabled={disabled} placeholder="What is this post about?" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="tags"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tags</FormLabel>
                <FormControl>
                  <InputTags {...field} disabled={disabled} placeholder="Type and press Enter" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="image"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cover image</FormLabel>
                <FormControl>
                  <ImageField
                    value={field.value}
                    onChange={(file) => {
                      form.clearErrors("image");
                      field.onChange(file);
                    }}
                    onRemove={() =>
                      form.setValue("image", "", { shouldDirty: true, shouldValidate: true })
                    }
                    onError={(message) => form.setError("image", { message })}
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

        <FormSection title="Body">
          <div className="space-y-6">
            <div className="border-b border-white/10">
              <UnderlineTabs
                label="Where the post lives"
                idPrefix="blog-published"
                options={PUBLISH_OPTIONS}
                value={publishedOn}
                onChange={changePublishedOn}
                disabled={disabled}
              />
            </div>

            <div
              id="blog-published-elsewhere-panel"
              role="tabpanel"
              aria-labelledby="blog-published-elsewhere-tab"
              hidden={publishedOn !== "elsewhere"}
            >
              <div className="grid gap-6 sm:grid-cols-[1fr_200px]">
                <FormField
                  name="externalUrl"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>URL</FormLabel>
                      <FormControl>
                        <Input {...field} type="url" disabled={disabled} placeholder="https://" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="source"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel>Published on</FormLabel>
                      <Select
                        name={field.name}
                        value={field.value || undefined}
                        onValueChange={field.onChange}
                        disabled={disabled}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full" aria-invalid={fieldState.invalid}>
                            <SelectValue placeholder="Choose a site" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {BLOG_SOURCES.map((option) => (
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
              </div>
            </div>

            <div
              id="blog-published-here-panel"
              role="tabpanel"
              aria-labelledby="blog-published-here-tab"
              hidden={publishedOn !== "here"}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-sm text-white/50">Body</span>
                  <UnderlineTabs
                    label="Body view"
                    idPrefix="blog-body"
                    options={VIEW_OPTIONS}
                    value={view}
                    onChange={setView}
                  />
                </div>
                <div
                  id="blog-body-edit-panel"
                  role="tabpanel"
                  aria-labelledby="blog-body-edit-tab"
                  hidden={view !== "edit"}
                >
                  <Editor
                    initialDoc={defaultValues.doc}
                    onChange={handleChangeDoc}
                    disabled={disabled}
                  />
                </div>
                <div
                  id="blog-body-preview-panel"
                  role="tabpanel"
                  aria-labelledby="blog-body-preview-tab"
                  hidden={view !== "preview"}
                  className="h-[600px] overflow-hidden rounded-sm border border-white/10"
                >
                  <div
                    tabIndex={0}
                    data-lenis-prevent
                    className="selection:!bg-primary h-full overflow-y-auto overscroll-contain px-4 py-8 select-text sm:px-8"
                  >
                    {view === "preview" && (
                      <div className="mx-auto max-w-4xl">
                        <Preview
                          doc={doc}
                          className="article-body !h-auto !max-h-none !overflow-visible rounded-none border-0 p-0"
                        />
                      </div>
                    )}
                  </div>
                </div>
                <FormField name="doc" control={form.control} render={() => <FormMessage />} />
              </div>
            </div>
          </div>
        </FormSection>

        <Controller
          name="hide"
          control={form.control}
          render={({ field }) => (
            <VisibilityField
              id="blog-visibility"
              hidden={field.value}
              onHiddenChange={field.onChange}
              disabled={disabled}
            />
          )}
        />

        <div className="sticky bottom-0 z-10 -mx-6 flex items-center gap-4 border-t border-white/10 bg-black/85 px-6 py-4 backdrop-blur-md md:mx-0 md:px-0">
          {!!id && onDelete && (
            <AdminButton variant="danger" disabled={disabled} onClick={onDelete} className="-ml-3">
              <Trash />
              <span className="max-sm:sr-only">Delete post</span>
            </AdminButton>
          )}
          <p className="ml-auto font-mono text-xs text-white/40 max-sm:hidden" aria-live="polite">
            {isDirty ? "Unsaved changes" : "No changes"}
          </p>
          <AdminButton type="submit" disabled={disabled} className="max-sm:ml-auto">
            {isSaving ? "Saving..." : id ? "Save changes" : "Create post"}
          </AdminButton>
        </div>
      </form>
    </Form>
  );
}
