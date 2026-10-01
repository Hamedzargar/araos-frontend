"use client";

import { AlertTriangle } from "lucide-react";

/**
 * Shown whenever the inquiry is in the `pending` attention state: a completed
 * step was reopened (quote edited, supplier added/removed) and a human must
 * re-confirm. Distinct from the step-level `pending` checklist status.
 */
export function PendingBanner() {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
      <div className="space-y-0.5">
        <p className="text-sm font-semibold text-amber-800">نیازمند اقدام</p>
        <p className="text-xs text-amber-700">
          یک مرحله تکمیل‌شده بازگشایی شده است. لطفاً بازبینی و تأیید مجدد کنید.
        </p>
      </div>
    </div>
  );
}
