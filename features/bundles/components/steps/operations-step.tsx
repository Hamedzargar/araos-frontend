"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

const SAMPLE_PLACEHOLDERS = {
  price: "در انتظار ثبت واحد عملیات",
  serviceCost: "در انتظار ثبت واحد عملیات",
  assembly: "در انتظار ثبت واحد عملیات",
  leadtime: "۱ تا ۳ روز",
};

export function OperationsStep() {
  const [tab, setTab] = useState<"operations" | "finance">("operations");

  const disabledField = (
    title: string,
    placeholder: string
  ) => (
    <div className="flex-1">
      <p className="mb-1 text-xs text-gray-600 dark:text-gray-400">{title}</p>
      <Input disabled placeholder={placeholder} />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-gray-200 dark:border-zinc-800">
        {(
          [
            { key: "operations", label: "عملیات" },
            { key: "finance", label: "مالی" },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
              tab === t.key
                ? "border-main-600 text-main-600 dark:border-main-400 dark:text-main-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-zinc-400"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "operations" ? (
        <div className="space-y-6">
          <p className="rounded-md bg-sky-50 px-3 py-2 text-xs text-sky-700 dark:bg-sky-950/30 dark:text-sky-300">
            این فیلدها توسط واحد عملیات پس از ثبت محصول تکمیل می‌شوند. شما می‌توانید وضعیت تکمیل را پس از تأیید مدیر پیگیری کنید.
          </p>

          <div className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-zinc-700">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">قیمت</h3>
            <div className="flex flex-col gap-3 sm:flex-row">
              {disabledField("قیمت تامین", SAMPLE_PLACEHOLDERS.price)}
              {disabledField("هزینه خدمات", SAMPLE_PLACEHOLDERS.serviceCost)}
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-zinc-700">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">وضعیت و زمان‌بندی</h3>
            <div className="flex flex-col gap-3 sm:flex-row">
              {disabledField("زمان اسمبل (بر پایه دقیقه)", SAMPLE_PLACEHOLDERS.assembly)}
              {disabledField("زمان آماده‌سازی (لیدتایم)", SAMPLE_PLACEHOLDERS.leadtime)}
            </div>
          </div>
        </div>
      ) : (
        <p className="rounded-md border border-dashed border-gray-300 p-6 text-center text-xs text-gray-400 dark:border-zinc-700">
          بخش مالی پس از تأیید مدیر توسط واحد مالی تکمیل می‌شود.
        </p>
      )}
    </div>
  );
}