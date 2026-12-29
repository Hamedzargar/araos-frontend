"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Toggle } from "@/components/ui/toggle";
import { cn, formatPrice, toEnglishDigits } from "@/lib/utils";
import { headcountSchema } from "../schemas/production-slot.schema";
import type {
  OpenShiftPayload,
  ProductionShiftConfig,
  ProductionSlot,
  UpdateShiftPayload,
} from "../types";
import { CapacityBar } from "./capacity-bar";

interface ShiftCardProps {
  /** Jalali `YYYY/MM/DD` the card belongs to. */
  date: string;
  shift: ProductionShiftConfig;
  slot?: ProductionSlot;
  criticalRate: number;
  isPending: boolean;
  /** Past days are view-only: toggle + headcount are disabled. */
  readOnly?: boolean;
  onOpen: (payload: OpenShiftPayload) => void;
  onUpdate: (id: number, payload: UpdateShiftPayload) => void;
}

export function ShiftCard({
  date,
  shift,
  slot,
  criticalRate,
  isPending,
  readOnly = false,
  onOpen,
  onUpdate,
}: ShiftCardProps) {
  const [headcount, setHeadcount] = useState(slot?.headcount ?? 1);
  const [syncedHeadcount, setSyncedHeadcount] = useState(slot?.headcount);

  // Re-sync the draft when the slot arrives or is updated elsewhere.
  if (slot?.headcount !== syncedHeadcount) {
    setSyncedHeadcount(slot?.headcount);
    setHeadcount(slot?.headcount ?? 1);
  }

  const isActive = slot?.status === "open" || slot?.status === "locked";
  const isLocked = slot?.status === "locked";
  const disabled = isPending || readOnly;

  const total = slot?.total_capacity ?? shift.minutes * headcount;
  const critical = slot?.critical_capacity ?? Math.round(total * criticalRate);
  const consumed = slot?.consumed_capacity ?? 0;
  const remaining = slot?.remaining_capacity ?? total - consumed;
  const personHours = (headcount * shift.minutes) / 60;

  const handleToggle = (next: boolean) => {
    if (readOnly) return;
    if (next) {
      if (slot) {
        onUpdate(slot.id, { status: "open" });
      } else {
        onOpen({
          date,
          shift: shift.value,
          headcount: Math.max(1, headcount),
          status: "open",
        });
      }
    } else if (slot) {
      onUpdate(slot.id, { status: "closed" });
    }
  };

  const commitHeadcount = () => {
    if (readOnly || !slot) return;
    const parsed = headcountSchema.safeParse(headcount);
    if (!parsed.success) {
      setHeadcount(slot.headcount);
      return;
    }
    if (parsed.data !== slot.headcount) {
      onUpdate(slot.id, { headcount: parsed.data });
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-gray-200 p-4",
        (!isActive || readOnly) && "bg-gray-50 opacity-70"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between border-b pb-2",
          isActive ? "border-gray-100" : "border-gray-200"
        )}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold">{shift.label}</span>
          {readOnly ? (
            <Badge tone="gray">گذشته</Badge>
          ) : (
            isLocked && <Badge tone="amber">قفل‌شده</Badge>
          )}
        </div>
        <Toggle checked={isActive} onChange={handleToggle} disabled={disabled} />
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-600">ساعات کاری</span>
        {/* sady: ترتیب درست ساعت شروع تا پایان در متن راست‌به‌چپ */}
        <span className="font-medium">
          <span dir="ltr">{shift.start}</span> تا{" "}
          <span dir="ltr">{shift.end}</span>
        </span>
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-600">
          تعداد نیرو{" "}
          <span className={isActive ? "text-red-500" : "text-gray-400"}>*</span>
        </span>
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            value={isActive ? headcount : ""}
            placeholder="-"
            disabled={!isActive || disabled}
            onChange={(event) =>
              setHeadcount(Number(toEnglishDigits(event.target.value)))
            }
            onBlur={commitHeadcount}
            className={cn(
              "w-16 rounded-lg border p-1.5 text-center text-sm focus:outline-none",
              isActive
                ? "border-gray-200 bg-white"
                : "border-gray-200 bg-gray-100 text-gray-400"
            )}
          />
          <span className="self-center text-gray-500">نفر</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-600">ظرفیت اسمی</span>
        <div className="flex gap-2">
          <input
            type="text"
            value={isActive ? `${shift.minutes / 60}` : ""}
            placeholder="-"
            disabled
            className={cn(
              "w-16 rounded-lg border p-1.5 text-center text-sm",
              isActive
                ? "border-gray-100 bg-gray-50 text-gray-400"
                : "border-gray-200 bg-gray-100 text-gray-400"
            )}
          />
          <span className="self-center text-gray-500">ساعت</span>
        </div>
      </div>

      <div
        className={cn(
          "mt-2 flex flex-col gap-2 border-t border-dashed pt-3 text-xs",
          isActive ? "border-gray-200" : "border-gray-300"
        )}
      >
        <div className="flex justify-between font-bold">
          <span>ظرفیت اسمی</span>
          <span>{formatPrice(personHours)} نفر-ساعت</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>ظرفیت شیفت:</span>
          <span>{formatPrice(total)} دقیقه</span>
        </div>
        <CapacityBar
          consumed={consumed}
          remaining={remaining}
          critical={critical}
          criticalRate={criticalRate}
          manualCeiling={slot?.manual_ceiling ?? total}
        />
      </div>
    </div>
  );
}
