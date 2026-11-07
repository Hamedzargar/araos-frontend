"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  /** Fixed footer rendered below the scrollable body. */
  footer?: React.ReactNode;
  size?: "md" | "lg";
  /** Edge the panel docks to. "end" is the left edge in RTL. Defaults to "start". */
  side?: "start" | "end";
}

/**
 * Sliding side panel, docked to the inline start edge by default (RTL: right).
 * General-purpose alternative to Modal for detail/context panels.
 */
export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
  size = "md",
  side = "start",
}: DrawerProps) {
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
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "absolute inset-y-0 flex max-w-full flex-col bg-white shadow-xl",
          side === "start" ? "start-0" : "end-0",
          size === "md" ? "w-full max-w-md" : "w-full max-w-xl"
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-5 py-4">
          <h2 className="text-base font-semibold text-gray-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="border-t border-gray-200 px-5 py-4">{footer}</div>
        )}
      </div>
    </div>
  );
}