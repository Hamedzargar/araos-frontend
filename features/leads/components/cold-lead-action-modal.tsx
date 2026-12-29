"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useInputSources } from "@/features/input-sources/hooks/use-input-sources";
import { useLeadOptionChoices } from "@/features/lead-options/hooks/use-lead-options";
import { FIELD_LIMITS, getApiErrorMessage, onlyDigits } from "@/lib/utils";
import { NegotiatorSelect } from "@/features/sales-meetings/components/negotiator-select";
import { useLeadMutations } from "../hooks/use-leads";
import type { Lead } from "../types";

const PHONE_TYPE_OPTIONS = [
  { value: "phone", label: "همراه" },
  { value: "fixed", label: "ثابت" },
] as const;

interface ExtraPhone {
  type: "phone" | "fixed";
  number: string;
  extension: string;
}

/** sady: مودال تعیین تکلیف لید سرد — تمام فیلدهای فرم ثبت لید قابل ویرایش + یادداشت اجباری، یا ارسال به استخر مرگ */
export function ColdLeadActionModal({
  lead,
  open,
  onClose,
}: {
  lead: Lead | null;
  open: boolean;
  onClose: () => void;
}) {
  const { sendToEvaluation, sendToDeathPool, assignColdLeadToSales } = useLeadMutations();
  const { data: sourcesData } = useInputSources({ per_page: 100 });
  const sourceOptions = (sourcesData?.data ?? []).map((s) => ({
    value: s.id,
    label: s.name,
  }));
  const unitOptions = useLeadOptionChoices("organizational_unit");
  const positionOptions = useLeadOptionChoices("organizational_position");
  const leadTypeOptions = useLeadOptionChoices("lead_type");
  const interactionTypeOptions = useLeadOptionChoices("interaction_type");

  const [mode, setMode] = useState<"evaluation" | "death" | "assign">("evaluation");
  const [assigneeId, setAssigneeId] = useState<number | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneType, setPhoneType] = useState<"phone" | "fixed">("phone");
  const [phoneExtension, setPhoneExtension] = useState("");
  const [extraPhones, setExtraPhones] = useState<ExtraPhone[]>([]);
  const [tradeName, setTradeName] = useState("");
  const [unit, setUnit] = useState("");
  const [position, setPosition] = useState("");
  const [leadType, setLeadType] = useState("");
  const [interactionType, setInteractionType] = useState("");
  const [sourceId, setSourceId] = useState<number | null>(null);
  const [referrerName, setReferrerName] = useState("");
  const [referrerPhone, setReferrerPhone] = useState("");
  const [otherChannelName, setOtherChannelName] = useState("");
  const [otherValues, setOtherValues] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open || !lead) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(lead.cold_pool_source === "sales" ? "assign" : "evaluation");
    setAssigneeId(null);
    setFullName(lead.full_name ?? "");
    setPhone(lead.phone ?? "");
    setPhoneType((lead.phone_type as "phone" | "fixed") ?? "phone");
    setPhoneExtension(lead.phone_extension ?? "");
    setExtraPhones(
      (lead.phones ?? [])
        .filter((p) => !p.is_default)
        .map((p) => ({
          type: p.type,
          number: p.number,
          extension: p.extension ?? "",
        }))
    );
    setTradeName(lead.organization_name ?? "");
    setUnit(lead.organizational_unit ?? "");
    setPosition(lead.organizational_position ?? "");
    setLeadType(lead.lead_type ?? "");
    setInteractionType(lead.interaction_type ?? "");
    setSourceId(lead.input_source?.id ?? null);
    setReferrerName(lead.referrer_name ?? "");
    setReferrerPhone(lead.referrer_phone ?? "");
    setOtherChannelName(lead.other_channel_name ?? "");
    setOtherValues(lead.other_values ?? {});
    setNotes("");
  }, [open, lead]);

  if (!lead) return null;

  const selectedSource = (sourcesData?.data ?? []).find(
    (s) => s.id === sourceId
  );

  const setOtherValue = (key: string, value: string) =>
    setOtherValues((prev) => ({ ...prev, [key]: value }));

  const submitEvaluation = () => {
    if (!notes.trim()) {
      toast.error("یادداشت / توضیحات الزامی است");
      return;
    }
    if (selectedSource?.requires_referrer) {
      if (!referrerName.trim() || !referrerPhone.trim()) {
        toast.error("نام و تلفن معرف برای این کانال الزامی است");
        return;
      }
    }
    if (selectedSource?.requires_other_name && !otherChannelName.trim()) {
      toast.error("نام سایر کانال برای این کانال الزامی است");
      return;
    }
    if (extraPhones.some((p) => !p.number.trim())) {
      toast.error("شماره‌های تماس اضافی را کامل کنید");
      return;
    }
    const cleanedOther = Object.fromEntries(
      Object.entries(otherValues).filter(([, v]) => v?.trim())
    );
    sendToEvaluation.mutate(
      {
        id: lead.id,
        payload: {
          full_name: fullName.trim() || null,
          phone: phone.trim() || null,
          phone_type: phoneType,
          phone_extension: phoneType === "fixed" ? phoneExtension.trim() || null : null,
          phones: extraPhones.map((p) => ({
            type: p.type,
            number: p.number.trim(),
            extension: p.type === "fixed" ? p.extension.trim() || null : null,
          })),
          trade_name: tradeName.trim() || null,
          organizational_unit: unit || null,
          organizational_position: position || null,
          lead_type: leadType || null,
          interaction_type: interactionType || null,
          input_source_id: sourceId,
          referrer_name: referrerName.trim() || null,
          referrer_phone: referrerPhone.trim() || null,
          other_channel_name: otherChannelName.trim() || null,
          other_values: Object.keys(cleanedOther).length ? cleanedOther : null,
          notes: notes.trim(),
        },
      },
      {
        onSuccess: () => {
          toast.success("لید به ارزیاب ارسال شد");
          onClose();
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "خطا در ارسال به ارزیاب")),
      }
    );
  };

  const submitDeath = () => {
    sendToDeathPool.mutate(lead.id, {
      onSuccess: () => {
        toast.success("لید به استخر مرگ منتقل شد");
        onClose();
      },
      onError: (error) =>
        toast.error(getApiErrorMessage(error, "خطا در انتقال به استخر مرگ")),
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

  const isSalesColdLead = lead.cold_pool_source === "sales";

  const otherInput = (key: string, label: string) => (
    <FormField label={label}>
      <Input
        value={otherValues[key] ?? ""}
        onChange={(e) => setOtherValue(key, e.target.value)}
      />
    </FormField>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تعیین تکلیف لید سرد"
      description={lead.organization_name ?? lead.full_name ?? undefined}
      size="xl"
    >
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
        <div className={`grid gap-2 ${isSalesColdLead ? "grid-cols-2" : "grid-cols-2"}`}>
          {!isSalesColdLead && (
            <button
              type="button"
              onClick={() => setMode("evaluation")}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                mode === "evaluation"
                  ? "border-main-600 bg-main-50 text-main-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              ارسال به ارزیاب
            </button>
          )}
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
          <button
            type="button"
            onClick={() => setMode("death")}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
              mode === "death"
                ? "border-red-500 bg-red-50 text-red-700"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            ارسال به استخر مرگ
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
        ) : mode === "evaluation" ? (
          <>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              برای ارسال به ارزیاب، جزییات لید را بررسی/اصلاح کنید و یادداشت
              الزامی است.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="نام تجاری / سازمان">
                <Input
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                />
              </FormField>

              <FormField label="واحد سازمانی">
                <Select
                  instanceId={`cold-lead-unit-${lead.id}`}
                  isClearable
                  options={unitOptions}
                  value={unitOptions.find((o) => o.value === unit) ?? null}
                  onChange={(opt) => setUnit(String(opt?.value ?? ""))}
                />
                {unit === "other" && otherInput("organizational_unit", "سایر واحد سازمانی")}
              </FormField>

              <FormField label="نام و نام خانوادگی رابط">
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </FormField>

              <FormField label="سمت سازمانی">
                <Select
                  instanceId={`cold-lead-position-${lead.id}`}
                  isClearable
                  options={positionOptions}
                  value={positionOptions.find((o) => o.value === position) ?? null}
                  onChange={(opt) => setPosition(String(opt?.value ?? ""))}
                />
                {position === "other" && otherInput("organizational_position", "سایر سمت سازمانی")}
              </FormField>
            </div>

            <div className="space-y-2 rounded-lg border border-gray-200 p-3">
              <p className="text-xs font-medium text-gray-700">شماره تماس رابط</p>
              <SegmentedControl
                options={PHONE_TYPE_OPTIONS}
                value={phoneType}
                onChange={(value) => {
                  setPhoneType(value);
                  if (value !== "fixed") setPhoneExtension("");
                }}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField label={phoneType === "fixed" ? "شماره ثابت" : "شماره همراه"}>
                  <Input
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={FIELD_LIMITS.landline}
                    value={phone}
                    onChange={(e) =>
                      setPhone(onlyDigits(e.target.value, FIELD_LIMITS.landline))
                    }
                  />
                </FormField>
                {phoneType === "fixed" && (
                  <FormField label="داخلی">
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={FIELD_LIMITS.extension}
                      value={phoneExtension}
                      onChange={(e) =>
                        setPhoneExtension(
                          onlyDigits(e.target.value, FIELD_LIMITS.extension)
                        )
                      }
                    />
                  </FormField>
                )}
              </div>

              <div className="space-y-2 border-t border-gray-100 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-600">شماره‌های تماس اضافی</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setExtraPhones((rows) => [
                        ...rows,
                        { type: "phone", number: "", extension: "" },
                      ])
                    }
                  >
                    <Plus className="h-3.5 w-3.5" />
                    افزودن شماره
                  </Button>
                </div>
                {extraPhones.map((row, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 gap-2 sm:grid-cols-[auto_1fr_1fr_auto] sm:items-end"
                  >
                    <SegmentedControl
                      options={PHONE_TYPE_OPTIONS}
                      value={row.type}
                      onChange={(value) =>
                        setExtraPhones((rows) =>
                          rows.map((r, i) =>
                            i === index
                              ? {
                                  ...r,
                                  type: value,
                                  extension: value === "fixed" ? r.extension : "",
                                }
                              : r
                          )
                        )
                      }
                    />
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={
                        row.type === "fixed"
                          ? FIELD_LIMITS.landline
                          : FIELD_LIMITS.mobile
                      }
                      placeholder={row.type === "fixed" ? "شماره ثابت" : "شماره همراه"}
                      value={row.number}
                      onChange={(e) => {
                        const maxLength =
                          row.type === "fixed"
                            ? FIELD_LIMITS.landline
                            : FIELD_LIMITS.mobile;
                        setExtraPhones((rows) =>
                          rows.map((r, i) =>
                            i === index
                              ? { ...r, number: onlyDigits(e.target.value, maxLength) }
                              : r
                          )
                        );
                      }}
                    />
                    {row.type === "fixed" ? (
                      <Input
                        dir="ltr"
                        inputMode="numeric"
                        maxLength={FIELD_LIMITS.extension}
                        placeholder="داخلی"
                        value={row.extension}
                        onChange={(e) =>
                          setExtraPhones((rows) =>
                            rows.map((r, i) =>
                              i === index
                                ? {
                                    ...r,
                                    extension: onlyDigits(
                                      e.target.value,
                                      FIELD_LIMITS.extension
                                    ),
                                  }
                                : r
                            )
                          )
                        }
                      />
                    ) : (
                      <div />
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-red-500"
                      onClick={() =>
                        setExtraPhones((rows) => rows.filter((_, i) => i !== index))
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="نوع لید">
                <Select
                  instanceId={`cold-lead-type-${lead.id}`}
                  isClearable
                  options={leadTypeOptions}
                  value={leadTypeOptions.find((o) => o.value === leadType) ?? null}
                  onChange={(opt) => setLeadType(String(opt?.value ?? ""))}
                />
                {leadType === "other" && otherInput("lead_type", "نوع لید (سایر)")}
              </FormField>

              <FormField label="نوع تعامل">
                <Select
                  instanceId={`cold-lead-interaction-${lead.id}`}
                  isClearable
                  options={interactionTypeOptions}
                  value={
                    interactionTypeOptions.find((o) => o.value === interactionType) ?? null
                  }
                  onChange={(opt) => setInteractionType(String(opt?.value ?? ""))}
                />
                {interactionType === "other" &&
                  otherInput("interaction_type", "نوع تعامل (سایر)")}
              </FormField>

              <FormField label="کانال ورودی">
                <Select
                  instanceId={`cold-lead-source-${lead.id}`}
                  isClearable
                  options={sourceOptions}
                  value={sourceOptions.find((o) => o.value === sourceId) ?? null}
                  onChange={(opt) => setSourceId(opt ? Number(opt.value) : null)}
                />
              </FormField>

              <FormField label="نام معرف">
                <Input
                  value={referrerName}
                  onChange={(e) => setReferrerName(e.target.value)}
                />
              </FormField>

              <FormField label="شماره همراه معرف">
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={FIELD_LIMITS.mobile}
                  value={referrerPhone}
                  onChange={(e) =>
                    setReferrerPhone(
                      onlyDigits(e.target.value, FIELD_LIMITS.mobile)
                    )
                  }
                />
              </FormField>

              <FormField label="نام سایر کانال">
                <Input
                  value={otherChannelName}
                  onChange={(e) => setOtherChannelName(e.target.value)}
                />
              </FormField>
            </div>

            <FormField label="یادداشت / توضیحات *">
              <Textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="توضیح دهید چه چیزی در جزییات لید تغییر کرد..."
              />
            </FormField>
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={onClose}>
                انصراف
              </Button>
              <Button
                variant="primary"
                onClick={submitEvaluation}
                disabled={sendToEvaluation.isPending}
              >
                {sendToEvaluation.isPending
                  ? "در حال ارسال..."
                  : "تایید و ارسال به ارزیاب"}
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              آیا مطمئن هستید که این لید به استخر مرگ منتقل شود؟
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
                  : "ارسال به استخر مرگ"}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
