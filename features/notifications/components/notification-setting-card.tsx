"use client";

import { useMemo, useState } from "react";
import { Loader2, RotateCcw, Save } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { MultiSelect, type SelectOption } from "@/components/ui/select";
import {
  SegmentedControl,
  type SegmentedOption,
} from "@/components/ui/segmented-control";
import { Toggle } from "@/components/ui/toggle";
import { formatApiError, getApiFieldErrors } from "@/lib/api-error";
import { useNotificationSettingMutations } from "../hooks/use-notifications";
import type { NotificationRoleOption, NotificationSetting } from "../types";

type AudienceMode = "all" | "roles";

const AUDIENCE_OPTIONS: readonly SegmentedOption<AudienceMode>[] = [
  { value: "all", label: "همه کاربران" },
  { value: "roles", label: "نقش‌های مشخص" },
];

function isNobody(roles: string[] | null): boolean {
  return roles !== null && roles.length === 0;
}

function sameRoles(a: string[] | null, b: string[] | null): boolean {
  if (a === null || b === null) return a === b;
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((value, index) => value === sortedB[index]);
}

function formatRoles(
  roles: string[] | null,
  roleLabels: Map<string, string>
): string {
  if (roles === null) return "همه کاربران";
  if (roles.length === 0) return "غیرفعال";
  return roles.map((name) => roleLabels.get(name) ?? name).join("، ");
}

interface NotificationSettingCardProps {
  setting: NotificationSetting;
  roles: NotificationRoleOption[];
  canManage: boolean;
}

export function NotificationSettingCard({
  setting,
  roles,
  canManage,
}: NotificationSettingCardProps) {
  const { updateSetting } = useNotificationSettingMutations();
  const initialEnabled = setting.enabled && !isNobody(setting.roles);
  const initialRoles =
    setting.roles && setting.roles.length > 0 ? setting.roles : [];
  const [enabled, setEnabled] = useState(initialEnabled);
  const [mode, setMode] = useState<AudienceMode>(
    initialRoles.length > 0 ? "roles" : "all"
  );
  const [selectedRoles, setSelectedRoles] = useState<string[]>(initialRoles);

  const roleLabels = useMemo(
    () => new Map(roles.map((role) => [role.name, role.label])),
    [roles]
  );

  const roleOptions = useMemo<SelectOption[]>(() => {
    const options = roles.map((role) => ({
      value: role.name,
      label: role.label,
    }));
    const known = new Set(options.map((option) => option.value));
    for (const name of selectedRoles) {
      if (!known.has(name)) {
        options.push({ value: name, label: name });
      }
    }
    return options;
  }, [roles, selectedRoles]);

  const selectedOptions = useMemo(
    () =>
      selectedRoles
        .map((name) => roleOptions.find((option) => option.value === name))
        .filter((option): option is SelectOption => Boolean(option)),
    [roleOptions, selectedRoles]
  );

  const baselineRoles = initialRoles.length > 0 ? initialRoles : null;
  const currentRoles: string[] | null =
    mode === "all" ? null : selectedRoles;
  const rolesInvalid = mode === "roles" && selectedRoles.length === 0;
  const isDirty =
    enabled !== initialEnabled || !sameRoles(currentRoles, baselineRoles);

  const defaultEnabled =
    setting.default_enabled && !isNobody(setting.default_roles);
  const defaultRoles =
    setting.default_roles && setting.default_roles.length > 0
      ? setting.default_roles
      : null;
  const isDefault =
    enabled === defaultEnabled && sameRoles(currentRoles, defaultRoles);
  const defaultSummary = defaultEnabled
    ? `فعال · ${formatRoles(setting.default_roles, roleLabels)}`
    : "غیرفعال";

  const showError = (error: unknown) => {
    const fieldErrors = getApiFieldErrors(error);
    const first = Object.values(fieldErrors)[0];
    toast.error(first || formatApiError(error));
  };

  const save = () => {
    if (rolesInvalid) {
      toast.error("حداقل یک نقش انتخاب کنید");
      return;
    }
    updateSetting.mutate(
      { key: setting.key, payload: { enabled, roles: currentRoles } },
      {
        onSuccess: () => toast.success("تنظیم اعلان ذخیره شد"),
        onError: showError,
      }
    );
  };

  const resetToDefaults = () => {
    updateSetting.mutate(
      {
        key: setting.key,
        payload: {
          enabled: setting.default_enabled,
          roles: setting.default_roles,
        },
      },
      {
        onSuccess: () => toast.success("تنظیم اعلان به پیش‌فرض بازنشانی شد"),
        onError: showError,
      }
    );
  };

  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-gray-900">{setting.label}</p>
        <Toggle
          checked={enabled}
          onChange={setEnabled}
          disabled={!canManage}
          label={enabled ? "فعال" : "غیرفعال"}
        />
      </div>

      <div className="mt-4 flex-1 space-y-3">
        <div>
          <p className="mb-1.5 text-xs font-medium text-gray-600">مخاطبان</p>
          <SegmentedControl
            options={AUDIENCE_OPTIONS}
            value={mode}
            onChange={setMode}
            disabled={!canManage}
          />
        </div>

        {mode === "roles" && (
          <div className="space-y-1.5">
            <MultiSelect
              instanceId={`notification-roles-${setting.key}`}
              options={roleOptions}
              value={selectedOptions}
              onChange={(options) =>
                setSelectedRoles(options.map((option) => String(option.value)))
              }
              placeholder="نقش‌ها را انتخاب کنید..."
              isDisabled={!canManage}
            />
            {rolesInvalid && (
              <p className="text-xs text-red-500">
                حداقل یک نقش انتخاب کنید.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
        <span className="text-[11px] text-gray-400">
          پیش‌فرض: {defaultSummary}
        </span>
        {canManage && (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="px-2"
              onClick={resetToDefaults}
              disabled={updateSetting.isPending || isDefault}
              aria-label="بازنشانی به پیش‌فرض"
              title="بازنشانی به پیش‌فرض"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="px-2"
              onClick={save}
              disabled={updateSetting.isPending || !isDirty || rolesInvalid}
              aria-label="ذخیره"
              title="ذخیره"
            >
              {updateSetting.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
