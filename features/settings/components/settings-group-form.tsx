"use client";

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { formatApiError } from "@/lib/api-error";
import { useSettingsMutations } from "../hooks/use-settings";
import type { Setting, SettingGroup } from "../types";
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

  const saveGroup = () => {
    if (changedKeys.length === 0) {
      toast.info("تغییری برای ذخیره وجود ندارد");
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
        onError: (error) => toast.error(formatApiError(error)),
      }
    );
  };

  const saveField = (setting: Setting) => {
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
        onError: (error) => toast.error(formatApiError(error)),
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
      onError: (error) => toast.error(formatApiError(error)),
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
