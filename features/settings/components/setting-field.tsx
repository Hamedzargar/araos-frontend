"use client";

import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import type {
  BankAccountRow,
  LeadLevelsValue,
  MarketingDropdownsValue,
  SaleMethodRateRow,
  Setting,
  ShiftsValue,
} from "../types";
import { BankAccountsRepeater } from "./bank-accounts-repeater";
import { JsonEditor } from "./json-editor";
import {
  LeadLevelsEditor,
  MarketingDropdownsEditor,
} from "./marketing-settings-editor";
import { SaleMethodRatesRepeater } from "./sale-method-rates-repeater";
import { ShiftsEditor } from "./shifts-editor";

function formatDefault(value: unknown): string {
  if (value == null) return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

interface SettingFieldProps {
  groupKey: string;
  setting: Setting;
  value: unknown;
  onChange: (value: unknown) => void;
  onSave: () => void;
  canManage: boolean;
  saving?: boolean;
}

export function SettingField({
  groupKey,
  setting,
  value,
  onChange,
  onSave,
  canManage,
  saving = false,
}: SettingFieldProps) {
  const isBankAccounts =
    groupKey === "bank_accounts" && setting.key === "accounts";
  const isShifts = groupKey === "production" && setting.key === "shifts";
  const isMarketingDropdowns =
    groupKey === "marketing" && setting.key === "dropdowns";
  const isLeadLevels =
    groupKey === "marketing" && setting.key === "lead_levels";
  const isSaleMethodRates =
    groupKey === "pricing" && setting.key === "sale_method_rates";
  const isJson = setting.type === "array" || setting.type === "json";

  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-gray-900">{setting.label}</p>
          <p className="text-xs text-gray-500" dir="ltr">
            {setting.key} · {setting.type}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isMarketingDropdowns && !isLeadLevels && (
            <span className="text-[11px] text-gray-400">
              پیش‌فرض: {formatDefault(setting.default)}
            </span>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSave}
            disabled={!canManage || saving}
          >
            <Save className="h-4 w-4" />
            ذخیره
          </Button>
        </div>
      </div>

      {setting.type === "bool" ? (
        <Toggle
          checked={Boolean(value)}
          onChange={(checked) => onChange(checked)}
          disabled={!canManage}
        />
      ) : setting.type === "int" || setting.type === "float" ? (
        <Input
          type="number"
          dir="ltr"
          step={setting.type === "float" ? "any" : "1"}
          disabled={!canManage}
          value={value == null ? "" : String(value)}
          onChange={(e) =>
            onChange(e.target.value === "" ? null : Number(e.target.value))
          }
        />
      ) : setting.type === "string" ? (
        <Input
          disabled={!canManage}
          value={value == null ? "" : String(value)}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : isBankAccounts ? (
        <BankAccountsRepeater
          value={(value as BankAccountRow[]) ?? []}
          onChange={onChange}
          disabled={!canManage}
        />
      ) : isShifts ? (
        <ShiftsEditor
          value={(value as ShiftsValue) ?? {}}
          onChange={onChange}
          disabled={!canManage}
        />
      ) : isMarketingDropdowns ? (
        <MarketingDropdownsEditor
          value={(value as MarketingDropdownsValue) ?? {}}
          onChange={onChange}
          disabled={!canManage}
        />
      ) : isLeadLevels ? (
        <LeadLevelsEditor
          value={(value as LeadLevelsValue) ?? { diamond: 0, golden: 0, silver: 0 }}
          onChange={onChange}
          disabled={!canManage}
        />
      ) : isSaleMethodRates ? (
        <SaleMethodRatesRepeater
          value={Array.isArray(value) ? (value as SaleMethodRateRow[]) : []}
          onChange={onChange}
          disabled={!canManage}
        />
      ) : isJson ? (
        <JsonEditor value={value} onChange={onChange} disabled={!canManage} />
      ) : (
        <Input
          disabled={!canManage}
          value={value == null ? "" : String(value)}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}
