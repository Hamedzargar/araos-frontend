"use client";

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { LEAD_OPTION_TYPE_LABELS } from "@/features/lead-options/types";
import { formatApiError, getApiFieldErrors } from "@/lib/api-error";
import { useSettingsMutations } from "../hooks/use-settings";
import { missingOtherScoreTypes } from "../lib/marketing-dropdowns";
import type { SaleMethodRateRow, Setting, SettingGroup } from "../types";
import { ResetSettingsModal } from "./reset-settings-modal";
import { SettingField } from "./setting-field";

interface SettingsGroupFormProps {
  group: SettingGroup;
  canManage: boolean;
}

export function SettingsGroupForm({
  group,
  canManage,
}: SettingsGroupFormProps) {
  const { updateGroup, updateSetting, resetGroup } = useSettingsMutations();

  const original = useMemo(
    () => Object.fromEntries(group.settings.map((s) => [s.key, s.value])),
    [group]
  );
  const [edits, setEdits] = useState<Record<string, unknown>>({});
  const [version, setVersion] = useState(0);
  const [resetOpen, setResetOpen] = useState(false);

  const valueOf = (key: string) => (key in edits ? edits[key] : original[key]);

  const changedKeys = Object.keys(edits).filter(
    (key) => JSON.stringify(edits[key]) !== JSON.stringify(original[key])
  );

  const validateMarketingDropdowns = (value: unknown) => {
    if (group.key !== "marketing") return true;
    const missing = missingOtherScoreTypes(value);
    if (missing.length === 0) return true;
    const labels = missing
      .map((type) => LEAD_OPTION_TYPE_LABELS[type as keyof typeof LEAD_OPTION_TYPE_LABELS] ?? type)
      .join("، ");
    toast.error(`امتیاز سایر برای این انواع الزامی است: ${labels}`);
    return false;
  };

  const validateSaleMethodRates = (value: unknown) => {
    if (group.key !== "pricing") return true;
    const rows = Array.isArray(value) ? (value as SaleMethodRateRow[]) : [];
    if (rows.length === 0) {
      toast.error("حداقل یک روش فروش الزامی است");
      return false;
    }
    const seen = new Set<string>();
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const key = row.key?.trim() ?? "";
      const label = row.label?.trim() ?? "";
      const rate = Number(row.rate);
      if (!key) {
        toast.error(`کلید ردیف ${i + 1} الزامی است`);
        return false;
      }
      if (!/^[A-Za-z0-9_-]+$/.test(key)) {
        toast.error(
          `کلید ردیف ${i + 1} فقط می‌تواند شامل حروف، اعداد، خط تیره و زیرخط باشد`
        );
        return false;
      }
      if (key.length > 100) {
        toast.error(`کلید ردیف ${i + 1} حداکثر ۱۰۰ کاراکتر است`);
        return false;
      }
      if (seen.has(key)) {
        toast.error(`کلید «${key}» تکراری است`);
        return false;
      }
      seen.add(key);
      if (!label) {
        toast.error(`عنوان ردیف ${i + 1} الزامی است`);
        return false;
      }
      if (label.length > 100) {
        toast.error(`عنوان ردیف ${i + 1} حداکثر ۱۰۰ کاراکتر است`);
        return false;
      }
      if (!Number.isFinite(rate) || rate < 0 || rate > 1) {
        toast.error(`نرخ ردیف ${i + 1} باید عددی بین ۰ و ۱ باشد`);
        return false;
      }
    }
    return true;
  };

  const showError = (error: unknown) => {
    const fieldErrors = getApiFieldErrors(error);
    const first = Object.values(fieldErrors)[0];
    toast.error(first || formatApiError(error));
  };

  const saveGroup = () => {
    if (changedKeys.length === 0) {
      toast.info("تغییری برای ذخیره وجود ندارد");
      return;
    }
    if (
      changedKeys.includes("dropdowns") &&
      !validateMarketingDropdowns(edits.dropdowns)
    ) {
      return;
    }
    if (
      changedKeys.includes("sale_method_rates") &&
      !validateSaleMethodRates(edits.sale_method_rates)
    ) {
      return;
    }
    const settings = Object.fromEntries(
      changedKeys.map((key) => [key, edits[key]])
    );
    updateGroup.mutate(
      { group: group.key, payload: { settings } },
      {
        onSuccess: () => {
          toast.success("تنظیمات گروه ذخیره شد");
          setEdits({});
          setVersion((v) => v + 1);
        },
        onError: showError,
      }
    );
  };

  const saveField = (setting: Setting) => {
    if (
      group.key === "marketing" &&
      setting.key === "dropdowns" &&
      !validateMarketingDropdowns(valueOf(setting.key))
    ) {
      return;
    }
    if (
      group.key === "pricing" &&
      setting.key === "sale_method_rates" &&
      !validateSaleMethodRates(valueOf(setting.key))
    ) {
      return;
    }
    updateSetting.mutate(
      {
        group: group.key,
        key: setting.key,
        payload: { value: valueOf(setting.key) },
      },
      {
        onSuccess: () => {
          toast.success("تنظیم ذخیره شد");
          setEdits((prev) => {
            const next = { ...prev };
            delete next[setting.key];
            return next;
          });
          setVersion((v) => v + 1);
        },
        onError: showError,
      }
    );
  };

  const reset = () => {
    resetGroup.mutate(group.key, {
      onSuccess: () => {
        toast.success("تنظیمات گروه بازنشانی شد");
        setEdits({});
        setVersion((v) => v + 1);
        setResetOpen(false);
      },
      onError: showError,
    });
  };

  return (
    <SectionCard title={group.label}>
      <div className="space-y-4">
        {group.settings.map((setting) => (
          <SettingField
            key={`${setting.key}-${version}`}
            groupKey={group.key}
            setting={setting}
            value={valueOf(setting.key)}
            onChange={(value) =>
              setEdits((prev) => ({ ...prev, [setting.key]: value }))
            }
            onSave={() => saveField(setting)}
            canManage={canManage}
            saving={updateSetting.isPending}
          />
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-gray-200 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => setResetOpen(true)}
          disabled={!canManage || resetGroup.isPending}
        >
          بازنشانی به پیش‌فرض
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={saveGroup}
          disabled={
            !canManage || updateGroup.isPending || changedKeys.length === 0
          }
        >
          {updateGroup.isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>
      </div>

      <ResetSettingsModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        group={group}
        onConfirm={reset}
        isLoading={resetGroup.isPending}
      />
    </SectionCard>
  );
}
