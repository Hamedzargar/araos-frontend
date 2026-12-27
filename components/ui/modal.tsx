"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: "md" | "lg" | "xl" | "full";
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = "md",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative w-full rounded-xl bg-white shadow-xl",
          size === "lg" && "max-w-2xl",
          size === "md" && "max-w-md",
          // sady: سایز متوسط-بزرگ برای مودال‌های لیستی (مثل انتخاب کالا/محصول)
          size === "xl" && "flex h-[80vh] w-[92vw] max-w-4xl flex-col",
          size === "full" && "flex h-[90vh] w-[90vw] max-w-none flex-col"
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-5 py-4">
          <div className="space-y-0.5">
            <h2 className="text-base font-semibold text-gray-900">
              {title}
            </h2>
            {description && (
              <p className="text-sm text-gray-500">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div
          className={cn(
            "px-5 py-4",
            size === "full"
              ? "flex-1 overflow-y-auto"
              : size === "xl"
                ? "flex min-h-0 flex-1 flex-col overflow-hidden"
                : "max-h-[70vh] overflow-y-auto"
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}