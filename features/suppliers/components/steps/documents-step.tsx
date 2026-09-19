"use client";

import { useState } from "react";
import { X, Upload, ImagePlus, Loader2 } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { SupplierFormValues, DOCUMENT_KIND_LABELS } from "../../schemas/supplier.schema";
import { supplierWizardService } from "../../services/supplier.service";
import { cn } from "@/lib/utils";

interface DocumentsStepProps {
  formMethods: UseFormReturn<SupplierFormValues>;
  uploadedMedia: Record<number, { url: string; file_name?: string }>;
  setUploadedMedia: React.Dispatch<React.SetStateAction<Record<number, { url: string; file_name?: string }>>>;
}

const KINDS = ["official_newspaper", "vat_cert", "contract"] as const;

export function DocumentsStep({ formMethods, uploadedMedia, setUploadedMedia }: DocumentsStepProps) {
  const { getValues, setValue, watch } = formMethods;
  const [uploading, setUploading] = useState<string | null>(null);

  const uploadFile = async (kind: (typeof KINDS)[number], file: File) => {
    setUploading(kind);
    try {
      const uploaded = await supplierWizardService.uploadDocument(file);
      const existing = getValues("documents").filter((d) => d.kind !== kind);
      setUploadedMedia((prev) => ({ ...prev, [uploaded.id]: { url: uploaded.url, file_name: uploaded.file_name } }));
      setValue("documents", [...existing, { kind, media_id: uploaded.id, url: uploaded.url, file_name: uploaded.file_name }], {
        shouldDirty: true,
        shouldValidate: true,
      });
    } finally {
      setUploading(null);
    }
  };

  const removeFile = (kind: (typeof KINDS)[number]) => {
    const doc = getValues("documents").find((d) => d.kind === kind);
    if (doc?.media_id) {
      deleteIfUnused(doc.media_id);
    }
    setValue("documents", getValues("documents").filter((d) => d.kind !== kind), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const deleteIfUnused = (id: number) => {
    setUploadedMedia((prev) => {
      if (!prev[id]) return prev;
      supplierWizardService.deleteMedia(id).catch(() => undefined);
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {KINDS.map((kind) => {
        const doc = watch("documents").find((d) => d.kind === kind) ?? null;
        const preview = doc?.media_id
          ? uploadedMedia[doc.media_id] ??
            (doc.url || doc.file_name
              ? { url: doc.url ?? "", file_name: doc.file_name }
              : null)
          : null;
        return (
          <div key={kind} className="space-y-2">
            <p className="text-sm font-semibold text-gray-900">{DOCUMENT_KIND_LABELS[kind]}</p>
            {preview ? (
              <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <ImagePlus className="h-6 w-6 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{preview.file_name || "فایل بارگذاری شد"}</p>
                    <p className="text-xs text-gray-500">آماده برای ثبت</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(kind)}
                  className="rounded p-1 text-gray-400 hover:text-red-500"
                  aria-label="حذف فایل"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center transition-colors hover:bg-gray-100",
                  uploading === kind && "opacity-60"
                )}
              >
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadFile(kind, file);
                    e.target.value = "";
                  }}
                />
                {uploading === kind ? (
                  <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                ) : (
                  <Upload className="h-6 w-6 text-gray-400" />
                )}
                <span className="text-xs text-gray-500">برای آپلود کلیک یا فایل را بکشید</span>
              </label>
            )}
          </div>
        );
      })}
    </div>
  );
}