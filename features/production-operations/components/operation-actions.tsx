// features/production-operations/components/operation-actions.tsx
"use client";

import { AlertCircle, Check, ScanBarcode, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OperationAction } from "../types";

const ACTIONS: {
  key: OperationAction;
  title: string;
  description: string;
  icon: typeof ScanBarcode;
  iconClassName: string;
}[] = [
  {
    key: "qc",
    title: "اسکن QC / بسته سالم",
    description: "اسکن بارکد هر بسته تولیدشده",
    icon: ScanBarcode,
    iconClassName: "bg-blue-50 text-blue-600",
  },
  {
    key: "scrap",
    title: "ثبت ضایعات",
    description: "درخواست مجدد قلم از انبار",
    icon: XCircle,
    iconClassName: "bg-red-50 text-red-500",
  },
  {
    key: "stop",
    title: "توقف کل تولید",
    description: "توقف همه لاین‌ها و ثبت علت",
    icon: AlertCircle,
    iconClassName: "bg-yellow-50 text-yellow-600",
  },
  {
    key: "finish",
    title: "اتمام اسمبل",
    description: "تایید پایان و ارسال گزارش",
    icon: Check,
    iconClassName: "bg-green-50 text-green-600",
  },
];

interface OperationActionsProps {
  activeAction: OperationAction;
  onSelect: (action: OperationAction) => void;
  disabled?: boolean;
}

export function OperationActions({
  activeAction,
  onSelect,
  disabled,
}: OperationActionsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {ACTIONS.map((action) => {
        const Icon = action.icon;
        const active = action.key === activeAction;
        return (
          <button
            key={action.key}
            type="button"
            onClick={() => onSelect(action.key)}
            disabled={disabled}
            className={cn(
              "flex flex-col items-center justify-center gap-3 rounded-xl bg-white p-4 text-center transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50",
              active ? "border-2 border-gray-800" : "border border-gray-200"
            )}
          >
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full",
                action.iconClassName
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="mb-1 text-sm font-bold text-gray-900">
                {action.title}
              </span>
              <span className="text-[10px] text-gray-500">
                {action.description}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
