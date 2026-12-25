"use client";

import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import {
  LEAD_OPTION_TABS,
  LEAD_OPTION_TYPE_LABELS,
  type LeadOptionTabType,
} from "@/features/lead-options/types";
import { cn } from "@/lib/utils";
import type { LeadLevelsValue, MarketingDropdownsValue } from "../types";

interface EditorProps<T> {
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}

export function MarketingDropdownsEditor({
  value,
  onChange,
  disabled = false,
}: EditorProps<MarketingDropdownsValue>) {
  const keys = LEAD_OPTION_TABS.filter(
    (type) => type in value
  ) as LeadOptionTabType[];
  const extraKeys = Object.keys(value).filter(
    (key) => !LEAD_OPTION_TABS.includes(key as LeadOptionTabType)
  );
  const orderedKeys = [...keys, ...(extraKeys as LeadOptionTabType[])];

  const patch = (
    type: string,
    next: Partial<MarketingDropdownsValue[string]>
  ) => {
    const current = value[type] ?? {
      scored: false,
      coefficient: 0,
      allows_other: false,
      other_score: null,
    };
    const merged = {
      scored: current.scored ?? false,
      coefficient: current.coefficient ?? 0,
      allows_other: current.allows_other ?? false,
      other_score: current.other_score ?? null,
      ...next,
    };
    if (merged.scored && merged.allows_other && merged.other_score == null) {
      merged.other_score = 0;
    }
    onChange({ ...value, [type]: merged });
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full text-right text-xs">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="p-3 font-bold text-gray-900">نوع کشویی</th>
            <th className="p-3 text-center font-bold text-gray-900">امتیازی</th>
            <th className="p-3 text-center font-bold text-gray-900">ضریب</th>
            <th className="p-3 text-center font-bold text-gray-900">
              سایر (متن آزاد)
            </th>
            <th className="p-3 text-center font-bold text-gray-900">
              امتیاز سایر
            </th>
          </tr>
        </thead>
        <tbody>
          {orderedKeys.map((type) => {
            const config = value[type] ?? {
              scored: false,
              coefficient: 0,
              allows_other: false,
              other_score: null,
            };
            const showOtherScore = config.allows_other && config.scored;
            return (
              <tr
                key={type}
                className="border-b border-gray-100 last:border-0"
              >
                <td className="p-3 font-medium text-gray-800">
                  {LEAD_OPTION_TYPE_LABELS[type] ?? type}
                </td>
                <td className="p-3 text-center">
                  <Toggle
                    checked={config.scored}
                    disabled={disabled}
                    onChange={(checked) => patch(type, { scored: checked })}
                  />
                </td>
                <td className="p-3">
                  <Input
                    type="number"
                    dir="ltr"
                    min={0}
                    max={10}
                    disabled={disabled}
                    value={String(config.coefficient ?? 0)}
                    onChange={(e) =>
                      patch(type, {
                        coefficient:
                          e.target.value === "" ? 0 : Number(e.target.value),
                      })
                    }
                  />
                </td>
                <td className="p-3 text-center">
                  <Toggle
                    checked={config.allows_other}
                    disabled={disabled}
                    onChange={(checked) =>
                      patch(type, { allows_other: checked })
                    }
                  />
                </td>
                <td className="p-3">
                  {showOtherScore ? (
                    <div className="space-y-1">
                      <Input
                        type="number"
                        dir="ltr"
                        min={0}
                        max={10}
                        required
                        disabled={disabled}
                        placeholder="۰ تا ۱۰"
                        value={
                          config.other_score == null
                            ? ""
                            : String(config.other_score)
                        }
                        className={cn(
                          config.other_score == null && "border-red-300"
                        )}
                        onChange={(e) =>
                          patch(type, {
                            other_score:
                              e.target.value === ""
                                ? null
                                : Number(e.target.value),
                          })
                        }
                      />
                      {config.other_score == null && (
                        <p className="text-[10px] text-red-500">
                          امتیاز سایر الزامی است
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function LeadLevelsEditor({
  value,
  onChange,
  disabled = false,
}: EditorProps<LeadLevelsValue>) {
  const levels: { key: keyof LeadLevelsValue; label: string }[] = [
    { key: "diamond", label: "الماس" },
    { key: "golden", label: "طلایی" },
    { key: "silver", label: "نقره‌ای" },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {levels.map(({ key, label }) => (
        <div
          key={key}
          className="rounded-lg border border-gray-200 p-3"
        >
          <p className="mb-2 text-xs font-medium text-gray-700">
            حداقل امتیاز {label}
          </p>
          <Input
            type="number"
            dir="ltr"
            min={0}
            max={100}
            disabled={disabled}
            value={String(value?.[key] ?? 0)}
            onChange={(e) =>
              onChange({
                ...value,
                [key]: e.target.value === "" ? 0 : Number(e.target.value),
              })
            }
          />
        </div>
      ))}
    </div>
  );
}
