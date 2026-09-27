"use client";

import { ClipboardCheck } from "lucide-react";

/**
 * Full-width colored banner used at the top of every inquiry step page:
 * title text on the right, white square icon on the left.
 */
export function StepBanner({ title }: { title: string }) {
  return (
    <div className="flex w-full items-center rounded-xl bg-slate-700 px-4 py-3 text-white gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-slate-700">
        <ClipboardCheck className="h-6 w-6" />
      </span>
      <span className="text-white font-semibold">{title}</span>
    </div>
  );
}