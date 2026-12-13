"use client";

import { format } from "date-fns";
import { ArrowUpRight, FileText, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { formatBytes } from "@/src/definitions/upload";
import AdminButton from "@/src/features/admin/shared/admin-button";
import AdminSection, { AdminSectionLoading } from "@/src/features/admin/shared/admin-section";
import FileDropzone from "@/src/features/admin/shared/file-dropzone";
import { adminTextLinkClasses } from "@/src/features/components/admin-header";

import { useGetResume } from "./api/use-get-resume";
import { useUploadResume } from "./api/use-upload-resume";

export default function ResumeSection() {
  const { data: resume, isLoading, isError, refetch } = useGetResume();
  const uploadMutation = useUploadResume();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const hasResume = !!resume?.url;

  const handleUpload = () => {
    if (!selectedFile) return;
    uploadMutation.mutate(selectedFile, {
      onSuccess: () => setSelectedFile(null),
    });
  };

  return (
    <AdminSection title="Resume" className="flex flex-1 flex-col">
      {isLoading ? (
        <AdminSectionLoading />
      ) : (
        <div className="short:gap-4 flex flex-1 flex-col gap-8">
          <div className="short:py-3 short:gap-2 flex flex-col gap-4 border-y border-white/10 py-5 sm:flex-row sm:items-center sm:justify-between">
            {isError ? (
              <>
                <p className="text-xl text-white/60">Couldn&apos;t load the current resume.</p>
                <AdminButton variant="quiet" onClick={() => refetch()} className="-ml-3 sm:ml-0">
                  Try again
                </AdminButton>
              </>
            ) : hasResume ? (
              <>
                <div className="space-y-2">
                  <p className="text-xl">Current resume</p>
                  <p className="font-mono text-sm text-white/50">
                    {resume.updatedAt &&
                      `Updated ${format(resume.updatedAt, "dd MMM yyyy, hh:mm a")} · `}
                    served at /resume
                  </p>
                </div>
                <a
                  href="/resume"
                  target="_blank"
                  rel="noreferrer noopener"
                  className={`${adminTextLinkClasses} font-mono text-sm`}
                >
                  View
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </a>
              </>
            ) : (
              <div className="space-y-2">
                <p className="text-xl">No resume yet</p>
                <p className="font-mono text-sm text-white/50">
                  Visitors get a 404 at /resume until you upload one.
                </p>
              </div>
            )}
          </div>

          <div className="short:gap-3 flex flex-1 flex-col gap-4">
            <p className="font-mono text-sm text-white/50">
              {hasResume ? "Replace it with a new PDF" : "Upload a PDF"}
            </p>
            {selectedFile ? (
              <div className="flex min-h-24 flex-1 flex-col items-center justify-center gap-5 rounded-md border border-white/15 px-4 py-3 text-center">
                <div className="flex max-w-full min-w-0 items-center gap-3 font-mono text-sm">
                  <FileText aria-hidden="true" className="size-4 shrink-0 text-white/50" />
                  <span className="truncate">{selectedFile.name}</span>
                  <span className="shrink-0 text-white/40">{formatBytes(selectedFile.size)}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    disabled={uploadMutation.isPending}
                    aria-label="Remove selected file"
                    className="focus-visible:outline-primary shrink-0 text-white/50 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <AdminButton onClick={handleUpload} disabled={uploadMutation.isPending}>
                  {uploadMutation.isPending
                    ? "Uploading..."
                    : hasResume
                      ? "Replace resume"
                      : "Upload resume"}
                </AdminButton>
              </div>
            ) : (
              <FileDropzone
                accept="application/pdf,.pdf"
                label="Drop a PDF or"
                hint="PDF"
                aria-label="Choose resume PDF"
                disabled={uploadMutation.isPending}
                onFile={setSelectedFile}
                onError={(message) => toast.error(message)}
                className="short:gap-3 min-h-24 flex-1 flex-col justify-center gap-5 text-center"
              />
            )}
          </div>
        </div>
      )}
    </AdminSection>
  );
}
