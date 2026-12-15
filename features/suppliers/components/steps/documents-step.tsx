"use client";

import { useState } from "react";
import { X, Upload, ImagePlus, Loader2 } from "lucide-react";
import { DOCUMENT_KIND_LABELS } from "../../schemas/supplier.schema";
import { supplierWizardService } from "../../services/supplier.service";
import type { SupplierDocument } from "../../types/supplier.types";
import { cn } from "@/lib/utils";

interface SupplierDocumentsEditorProps {
  value: SupplierDocument[];
  onChange: (value: SupplierDocument[]) => void;
  disabled?: boolean;
}

const KINDS = ["official_newspaper", "vat_cert", "contract"] as const;

/** Controlled document uploader used by the supplier profile editor. */
export function SupplierDocumentsEditor({
  value,
  onChange,
  disabled = false,
}: SupplierDocumentsEditorProps) {
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadedMedia, setUploadedMedia] = useState<
    Record<number, { url: string; file_name?: string }>
  >({});

  const uploadFile = async (kind: (typeof KINDS)[number], file: File) => {
    setUploading(kind);
    try {
      const uploaded = await supplierWizardService.uploadDocument(file);
      const existing = value.filter((d) => d.kind !== kind);
      setUploadedMedia((prev) => ({
        ...prev,
        [uploaded.id]: { url: uploaded.url, file_name: uploaded.file_name },
      }));
      onChange([
        ...existing,
        {
          kind,
          media_id: uploaded.id,
          url: uploaded.url,
          file_name: uploaded.file_name,
        },
      ]);
    } finally {
      setUploading(null);
    }
  };

  const removeFile = (kind: (typeof KINDS)[number]) => {
    const doc = value.find((d) => d.kind === kind);
    if (doc?.media_id) {
      supplierWizardService.deleteMedia(doc.media_id).catch(() => undefined);
    }
    onChange(value.filter((d) => d.kind !== kind));
  };

  return (
    <div className="space-y-5">
      {KINDS.map((kind) => {
        const doc = value.find((d) => d.kind === kind) ?? null;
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
                  disabled={disabled}
                  onClick={() => removeFile(kind)}
                  className="rounded p-1 text-gray-400 hover:text-red-500 disabled:opacity-50"
                  aria-label="حذف فایل"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center transition-colors hover:bg-gray-100",
                  (uploading === kind || disabled) && "pointer-events-none opacity-60"
                )}
              >
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png"
                  disabled={disabled}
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
