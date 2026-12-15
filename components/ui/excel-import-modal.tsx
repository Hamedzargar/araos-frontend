"use client";

import { useRef, useState, type ReactNode } from "react";
import { Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import { Alert } from "./alert";
import { Badge } from "./badge";
import { Button, buttonClasses } from "./button";
import { InfoTile } from "./info-tile";
import { Modal } from "./modal";
import { formatApiError, getApiFieldErrors } from "@/lib/api-error";

export type ExcelImportStatus = "created" | "skipped" | "failed";

export interface ExcelImportSummary {
  total_rows: number;
  created: number;
  skipped: number;
  failed: number;
}

export interface ExcelImportRowView {
  row: number;
  status: ExcelImportStatus;
  name?: string | null;
  detail?: ReactNode;
}

export interface ExcelImportResultView {
  summary: ExcelImportSummary;
  rows: ExcelImportRowView[];
  /** Optional extra content rendered under the summary tiles. */
  extra?: ReactNode;
}

const STATUS_META: Record<
  ExcelImportStatus,
  { label: string; tone: "green" | "amber" | "red" }
> = {
  created: { label: "ایجاد شد", tone: "green" },
  skipped: { label: "نادیده گرفته شد", tone: "amber" },
  failed: { label: "خطا", tone: "red" },
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

interface ExcelImportModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Warning/help content shown above the file picker. */
  help?: ReactNode;
  /** Header of the row-name column. */
  nameLabel?: string;
  onDownloadTemplate: () => void;
  isDownloading?: boolean;
  /** Uploads the file and maps the API response to the shared result view. */
  onImport: (file: File) => Promise<ExcelImportResultView>;
  /** Optional override for the upload error message. */
  formatError?: (error: unknown) => string;
}

/** Shared `.xlsx` upload modal with file validation and a per-row result table. */
export function ExcelImportModal({
  open,
  onClose,
  title,
  description,
  help,
  nameLabel = "نام",
  onDownloadTemplate,
  isDownloading = false,
  onImport,
  formatError,
}: ExcelImportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [result, setResult] = useState<ExcelImportResultView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setFile(null);
    setFileError(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFile = (selected: File | null) => {
    setFileError(null);
    setError(null);
    if (!selected) {
      setFile(null);
      return;
    }
    if (!selected.name.toLowerCase().endsWith(".xlsx")) {
      setFile(null);
      setFileError("فقط فایل اکسل با پسوند .xlsx مجاز است.");
      return;
    }
    if (selected.size > MAX_FILE_SIZE) {
      setFile(null);
      setFileError("حجم فایل نباید بیشتر از ۵ مگابایت باشد.");
      return;
    }
    setFile(selected);
  };

  const handleImport = async () => {
    if (!file) {
      setFileError("یک فایل اکسل انتخاب کنید.");
      return;
    }
    setError(null);
    setIsPending(true);
    try {
      const data = await onImport(file);
      setResult(data);
    } catch (e) {
      const fieldError = Object.values(getApiFieldErrors(e))[0];
      setError(fieldError ?? (formatError ? formatError(e) : formatApiError(e)));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      description={description}
      size="lg"
    >
      {result ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <InfoTile label="کل ردیف‌ها" value={result.summary.total_rows} />
            <InfoTile label="ایجاد شده" value={result.summary.created} />
            <InfoTile
              label="نادیده گرفته شده"
              value={result.summary.skipped}
            />
            <InfoTile label="ناموفق" value={result.summary.failed} />
          </div>

          {result.extra}

          <div className="max-h-72 overflow-auto rounded-lg border border-gray-200">
            <table className="w-full text-right text-sm">
              <thead className="sticky top-0 bg-gray-50">
                <tr className="border-b border-gray-200">
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    ردیف
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    وضعیت
                  </th>
                  <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                    {nameLabel}
                  </th>
                  <th className="p-3 font-bold text-gray-900">توضیح</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => {
                  const meta = STATUS_META[row.status];
                  return (
                    <tr
                      key={row.row}
                      className="border-b border-gray-100 last:border-0"
                    >
                      <td className="whitespace-nowrap p-3 text-gray-600">
                        {row.row}
                      </td>
                      <td className="whitespace-nowrap p-3">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      </td>
                      <td className="p-3 text-gray-800">{row.name ?? "—"}</td>
                      <td className="p-3 text-gray-600">{row.detail ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={reset}>
              ورود فایل دیگر
            </Button>
            <Button variant="primary" onClick={handleClose}>
              بستن
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {help}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            />
            <button
              type="button"
              className={buttonClasses("outline")}
              onClick={() => inputRef.current?.click()}
            >
              <FileSpreadsheet className="h-4 w-4" />
              انتخاب فایل اکسل
            </button>
            <span className="truncate text-sm text-gray-600" dir="auto">
              {file ? file.name : "فایلی انتخاب نشده است."}
            </span>
          </div>

          {fileError && <p className="text-xs text-red-500">{fileError}</p>}
          {error && (
            <Alert tone="danger" title="ورود ناموفق">
              {error}
            </Alert>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <Button
              variant="ghost"
              onClick={onDownloadTemplate}
              disabled={isDownloading}
            >
              {isDownloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              دانلود قالب
            </Button>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={handleClose}>
                انصراف
              </Button>
              <Button
                variant="primary"
                onClick={handleImport}
                disabled={!file || isPending}
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                ورود با اکسل
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
