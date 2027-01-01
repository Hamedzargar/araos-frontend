"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  hasPermission,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useCrmSettingsMutations, useSlaStages } from "../hooks/use-crm-settings";
import { slaStageSchema } from "../schemas/crm-settings.schema";
import type { SlaStage } from "../types";

const METRIC_OPTIONS = [{ value: "hours", label: "ساعت" }];

function SlaStageRow({
  stage,
  canManage,
}: {
  stage: SlaStage;
  canManage: boolean;
}) {
  const { updateSlaStage } = useCrmSettingsMutations();
  const [hours, setHours] = useState(String(stage.deadline_hours));

  const handleSave = () => {
    const parsed = slaStageSchema.safeParse({
      deadline_hours: hours.trim() === "" ? Number.NaN : Number(hours),
    });
    if (!parsed.success) {
      toast.error(
        parsed.error.issues[0]?.message ?? "مهلت باید بزرگ‌تر از ۰ باشد"
      );
      return;
    }
    updateSlaStage.mutate(
      { id: stage.id, payload: parsed.data },
      {
        onSuccess: () => toast.success("مهلت ذخیره شد"),
        onError: () => toast.error("خطا در ذخیره مهلت"),
      }
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 p-4">
      <span className="min-w-40 flex-1 text-sm font-medium text-gray-900">
        {stage.name}
      </span>
      <div className="w-28">
        <Input
          type="number"
          step="any"
          min={0}
          dir="ltr"
          value={hours}
          disabled={!canManage}
          onChange={(e) => setHours(e.target.value)}
        />
      </div>
      <div className="w-28">
        <Select
          instanceId={`sla-metric-${stage.id}`}
          options={METRIC_OPTIONS}
          value={METRIC_OPTIONS[0]}
          onChange={() => undefined}
          isDisabled
        />
      </div>
      <Badge tone="amber">
        هشدار در {stage.warning_percent ?? 75}٪ زمان باقی‌مانده
      </Badge>
      {canManage && (
        <Button
          variant="primary"
          size="sm"
          onClick={handleSave}
          disabled={updateSlaStage.isPending}
        >
          {updateSlaStage.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          ذخیره
        </Button>
      )}
    </div>
  );
}

export function SlaStagesTab() {
  const { data, isLoading } = useSlaStages();
  const { data: permissions } = usePermissions();
  const canManage = hasPermission(permissions, "crm.settings.manage");

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-main-500" />
      </div>
    );
  }

  const stages = data ?? [];
  if (stages.length === 0) {
    return (
      <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
        مرحله‌ای ثبت نشده است.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {stages.map((stage) => (
        <SlaStageRow key={stage.id} stage={stage} canManage={canManage} />
      ))}
    </div>
  );
}
