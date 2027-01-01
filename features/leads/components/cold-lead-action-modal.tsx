"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { NegotiatorSelect } from "@/features/sales-meetings/components/negotiator-select";
import {
  canRequestCustomerLead,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminPicker } from "@/features/users/hooks/use-users";
import { adminPickerLabel } from "@/features/users/lib/admin-label";
import { getApiErrorMessage } from "@/lib/utils";
import { useLeadMutations, useUnitsWithNegotiator } from "../hooks/use-leads";
import type { Lead } from "../types";

type Mode = "assign" | "assign_crm" | "assign_marketing" | "death";

/**
 * sady: مودال تعیین تکلیف لید سرد — ارجاع به کارشناس (فروش/CRM/مارکتینگ)
 * یا ارسال به استخر خاموش
 */
export function ColdLeadActionModal({
  lead,
  open,
  onClose,
}: {
  lead: Lead | null;
  open: boolean;
  onClose: () => void;
}) {
  const {
    sendToDeathPool,
    assignColdLeadToSales,
    assignColdLeadToCrm,
    assignColdLeadToMarketing,
  } = useLeadMutations();

  const { data: crmAdminsData, isLoading: crmAdminsLoading } = useAdminPicker({
    crm_role: "specialist",
    per_page: 100,
  });
  const { data: marketingAdminsData, isLoading: marketingAdminsLoading } =
    useAdminPicker({
      lead_permission: "prospector",
      per_page: 100,
    });
  const { data: permissions } = usePermissions();
  const canRequestCustomerLeadAccess = canRequestCustomerLead(permissions);

  const { data: unitNegotiators } = useUnitsWithNegotiator(
    lead?.customer_id ?? 0,
    open && lead?.cold_pool_source === "crm" && canRequestCustomerLeadAccess
  );

  const [mode, setMode] = useState<Mode>("death");
  const [assigneeId, setAssigneeId] = useState<number | null>(null);
  const [crmSpecialistId, setCrmSpecialistId] = useState<number | null>(null);
  const [marketingSpecialistId, setMarketingSpecialistId] = useState<number | null>(null);

  useEffect(() => {
    if (!open || !lead) return;
    const source = lead.cold_pool_source;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(
      source === "sales"
        ? "assign"
        : source === "crm"
          ? "assign_crm"
          : "assign_marketing"
    );
    setAssigneeId(null);
    setCrmSpecialistId(lead.crm_specialist_id ?? null);
    setMarketingSpecialistId(null);
  }, [open, lead]);

  useEffect(() => {
    if (!open || !lead || lead.cold_pool_source !== "crm" || !unitNegotiators) return;
    const binding = unitNegotiators.find(
      (item) => item.organization_unit === lead.organizational_unit
    );
    if (binding) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAssigneeId(binding.admin.id);
    }
  }, [open, lead, unitNegotiators]);

  if (!lead) return null;

  const isSalesColdLead = lead.cold_pool_source === "sales";
  const isCrmColdLead = lead.cold_pool_source === "crm";

  const crmSpecialistOptions = (crmAdminsData?.data ?? []).map((admin) => ({
    value: admin.id,
    label: adminPickerLabel(admin),
  }));
  const marketingSpecialistOptions = (marketingAdminsData?.data ?? []).map(
    (admin) => ({
      value: admin.id,
      label: adminPickerLabel(admin),
    })
  );

  const submitDeath = () => {
    sendToDeathPool.mutate(lead.id, {
      onSuccess: () => {
        toast.success("لید به استخر خاموش منتقل شد");
        onClose();
      },
      onError: (error) =>
        toast.error(getApiErrorMessage(error, "خطا در انتقال به استخر خاموش")),
    });
  };

  const submitAssignToSales = () => {
    if (!assigneeId) {
      toast.error("کارشناس فروش مقصد را انتخاب کنید");
      return;
    }
    assignColdLeadToSales.mutate(
      { id: lead.id, assignedAdminId: assigneeId },
      {
        onSuccess: () => {
          toast.success("لید به کارشناس فروش ارجاع شد و به Funnel 3 بازگشت");
          onClose();
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "خطا در ارجاع به کارشناس فروش")),
      }
    );
  };

  const submitAssignToCrm = () => {
    if (!crmSpecialistId) {
      toast.error("کارشناس CRM مقصد را انتخاب کنید");
      return;
    }
    assignColdLeadToCrm.mutate(
      { id: lead.id, assignedAdminId: crmSpecialistId },
      {
        onSuccess: () => {
          toast.success("لید به کارشناس CRM ارجاع شد و به مرحله قبلی بازگشت");
          onClose();
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "خطا در ارجاع به کارشناس CRM")),
      }
    );
  };

  const submitAssignToMarketing = () => {
    if (!marketingSpecialistId) {
      toast.error("کارشناس مارکتینگ مقصد را انتخاب کنید");
      return;
    }
    assignColdLeadToMarketing.mutate(
      { id: lead.id, assignedAdminId: marketingSpecialistId },
      {
        onSuccess: () => {
          toast.success(
            "لید به کارشناس مارکتینگ ارجاع شد و به مرحله قبلی بازگشت"
          );
          onClose();
        },
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, "خطا در ارجاع به کارشناس مارکتینگ")
          ),
      }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تعیین تکلیف لید سرد"
      description={lead.organization_name ?? lead.full_name ?? undefined}
      size="xl"
    >
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
        <div className="grid grid-cols-2 gap-2">
          {isSalesColdLead && (
            <button
              type="button"
              onClick={() => setMode("assign")}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                mode === "assign"
                  ? "border-main-600 bg-main-50 text-main-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              ارجاع به کارشناس فروش دیگر
            </button>
          )}
          {isCrmColdLead && (
            <button
              type="button"
              onClick={() => setMode("assign_crm")}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                mode === "assign_crm"
                  ? "border-main-600 bg-main-50 text-main-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              اتصال به کارشناس CRM
            </button>
          )}
          {!isSalesColdLead && !isCrmColdLead && (
            <button
              type="button"
              onClick={() => setMode("assign_marketing")}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                mode === "assign_marketing"
                  ? "border-main-600 bg-main-50 text-main-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              ارجاع به کارشناس مارکتینگ
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode("death")}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
              mode === "death"
                ? "border-red-500 bg-red-50 text-red-700"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            ارسال به استخر خاموش
          </button>
        </div>

        {mode === "assign" ? (
          <>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              این لید سرد از Funnel 3 آمده است؛ کارشناس فروش مقصد را انتخاب کنید.
              اطلاعات لید تغییر نمی‌کند و لید به Funnel 3 بازمی‌گردد.
            </p>
            <FormField label="کارشناس فروش مقصد *">
              <NegotiatorSelect
                value={assigneeId}
                onChange={setAssigneeId}
                instanceId={`cold-lead-assignee-${lead.id}`}
                placeholder="انتخاب کارشناس فروش..."
              />
            </FormField>
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={onClose}>
                انصراف
              </Button>
              <Button
                variant="primary"
                onClick={submitAssignToSales}
                disabled={!assigneeId || assignColdLeadToSales.isPending}
              >
                {assignColdLeadToSales.isPending
                  ? "در حال ارجاع..."
                  : "ارجاع به کارشناس فروش"}
              </Button>
            </div>
          </>
        ) : mode === "assign_crm" ? (
          <>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              این لید سرد از کانال CRM آمده است؛ کارشناس CRM مقصد را انتخاب کنید.
              لید به همان مرحله قبل از سرد شدن بازمی‌گردد.
            </p>
            <FormField label="کارشناس CRM مقصد *">
              <Select
                instanceId={`cold-lead-crm-assignee-${lead.id}`}
                options={crmSpecialistOptions}
                value={
                  crmSpecialistOptions.find(
                    (option) => option.value === crmSpecialistId
                  ) ?? null
                }
                onChange={(option) =>
                  setCrmSpecialistId(option ? Number(option.value) : null)
                }
                placeholder={
                  crmAdminsLoading
                    ? "در حال بارگذاری..."
                    : "انتخاب کارشناس CRM..."
                }
                isDisabled={crmAdminsLoading}
                noOptionsMessage="کارشناس CRM یافت نشد"
              />
            </FormField>
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={onClose}>
                انصراف
              </Button>
              <Button
                variant="primary"
                onClick={submitAssignToCrm}
                disabled={!crmSpecialistId || assignColdLeadToCrm.isPending}
              >
                {assignColdLeadToCrm.isPending
                  ? "در حال ارجاع..."
                  : "ارجاع به کارشناس CRM"}
              </Button>
            </div>
          </>
        ) : mode === "assign_marketing" ? (
          <>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              این لید سرد مارکتینگ است؛ کارشناس مارکتینگ مقصد را انتخاب کنید.
              اطلاعات لید تغییر نمی‌کند و لید به همان مرحله قبل از سرد شدن
              بازمی‌گردد.
            </p>
            <FormField label="کارشناس مارکتینگ مقصد *">
              <Select
                instanceId={`cold-lead-marketing-assignee-${lead.id}`}
                options={marketingSpecialistOptions}
                value={
                  marketingSpecialistOptions.find(
                    (option) => option.value === marketingSpecialistId
                  ) ?? null
                }
                onChange={(option) =>
                  setMarketingSpecialistId(option ? Number(option.value) : null)
                }
                placeholder={
                  marketingAdminsLoading
                    ? "در حال بارگذاری..."
                    : "انتخاب کارشناس مارکتینگ..."
                }
                isDisabled={marketingAdminsLoading}
                noOptionsMessage="کارشناس مارکتینگ یافت نشد"
              />
            </FormField>
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={onClose}>
                انصراف
              </Button>
              <Button
                variant="primary"
                onClick={submitAssignToMarketing}
                disabled={
                  !marketingSpecialistId || assignColdLeadToMarketing.isPending
                }
              >
                {assignColdLeadToMarketing.isPending
                  ? "در حال ارجاع..."
                  : "ارجاع به کارشناس مارکتینگ"}
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              آیا مطمئن هستید که این لید به استخر خاموش منتقل شود؟
            </p>
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={onClose}>
                انصراف
              </Button>
              <Button
                variant="danger"
                onClick={submitDeath}
                disabled={sendToDeathPool.isPending}
              >
                {sendToDeathPool.isPending
                  ? "در حال انتقال..."
                  : "ارسال به استخر خاموش"}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
