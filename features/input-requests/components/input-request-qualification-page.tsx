"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Info, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { SectionCard } from "@/components/ui/section-card";
import { AsyncSelect, Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { customerService } from "@/features/customers/services/customer.service";
import { LeadInfoSection } from "@/features/leads/components/lead-info-section";
import { useLeadRejectionReasons } from "@/features/leads/hooks/use-leads";
import { leadService } from "@/features/leads/services/lead.service";
import {
  canManageInputRequests,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  INDUSTRIES,
  LEAD_POOLS,
  ORGANIZATION_SIZES,
  ORGANIZATIONAL_UNITS,
  enumLabel,
} from "@/lib/enums";
import {
  useInputRequestBrief,
  useInputRequestMutations,
} from "../hooks/use-input-requests";
import type { SimilarCustomer } from "../types";

const REASON_LABELS: Record<string, string> = {
  active_admin: "کارشناس فعال دارد",
  reserved: "در بازه رزرو است",
};

const MATCH_LABELS: Record<string, string> = {
  trade_name: "نام تجاری",
  legal_name: "نام حقوقی",
  national_id: "شناسه ملی",
  phone: "تلفن",
  email: "ایمیل",
};

/** Qualification page for a lead in the evaluation queue (input-requests). */
export function InputRequestQualificationPage({ leadId }: { leadId: number }) {
  const router = useRouter();
  const { data: brief, isLoading } = useInputRequestBrief(leadId);
  const lead = brief?.lead_detail ?? null;
  const notes = brief?.notes ?? [];
  const { approveInputRequest, rejectInputRequest } = useInputRequestMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageInputRequests(permissions);
  const { data: reasons } = useLeadRejectionReasons();
  const [pool, setPool] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(
    null
  );
  const [selectedCustomerLabel, setSelectedCustomerLabel] = useState("");
  const [assessmentNotes, setAssessmentNotes] = useState("");
  const [rejectOpen, setRejectOpen] = useState(false);

  const initialNote = notes.find((note) => note.context === "lead");

  const excludedCustomerId =
    lead?.customer_id ?? brief?.new_customer?.id ?? null;

  const loadCustomerOptions = async (input: string) => {
    const term = input.trim();
    if (term.length < 2) return [];
    const res = await customerService.getList({
      search: term,
      per_page: 20,
      exclude_id: excludedCustomerId ?? undefined,
    });
    return (res.data ?? []).map((c) => ({
      value: c.id,
      label: c.trade_name ?? c.legal_name,
    }));
  };

  const selectCustomer = (id: number | null, label = "") => {
    if (!canManage) return;
    setSelectedCustomerId(id);
    setSelectedCustomerLabel(label);
  };

  const onApprove = async () => {
    if (!pool) return;
    const note = assessmentNotes.trim();
    if (note) {
      await leadService
        .createNote(leadId, { body: note })
        .catch(() => undefined);
    }
    approveInputRequest.mutate(
      {
        id: leadId,
        payload: {
          pool,
          existing_customer_id: selectedCustomerId ?? undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("لید با موفقیت ارزیابی شد و به قیف وارد شد");
          router.push("/dashboard/marketing/input-requests");
        },
        onError: (error) => {
          const err = error as {
            response?: {
              data?: {
                message?: string;
                error?: { message?: string };
                errors?: Record<string, string[]>;
              };
            };
          };
          const message =
            err.response?.data?.errors?.organization_unit?.[0] ??
            err.response?.data?.error?.message ??
            err.response?.data?.message ??
            "خطا در تایید لید";
          toast.error(message);
        },
      }
    );
  };

  const onReject = (reasonId: number, notes: string) => {
    rejectInputRequest.mutate(
      {
        id: leadId,
        payload: {
          rejection_reason_id: reasonId,
          rejection_notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("لید رد شد");
          setRejectOpen(false);
          router.push("/dashboard/marketing/input-requests");
        },
        onError: () => toast.error("خطا در رد لید"),
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!lead) return null;

  const leadUnit = lead.organizational_unit ?? brief?.lead.organizational_unit;
  const messages = (brief?.messages ?? []).filter(
    (message) => message.code !== "new_customer"
  );

  const unitFor = (similar: SimilarCustomer) =>
    similar.units.find((u) => u.organization_unit === leadUnit);

  return (
    <div className="w-full space-y-6">
      {initialNote && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <p className="text-sm font-semibold text-amber-800">یادداشت اولیه</p>
            <p className="mt-1 text-sm text-amber-700">{initialNote.body}</p>
          </div>
        </div>
      )}

      <PageHeader
        title="ارزیابی لید"
        description="ارزیابی لیدهای وارد شده در سیستم"
      />

      <LeadInfoSection lead={lead} />

      {messages.length > 0 && (
            <SectionCard title="هشدارهای ارزیابی">
              <ul className="space-y-2">
                {messages.map((message, index) => (
                  <li
                    key={`${message.code}-${index}`}
                    className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800"
                  >
                    <Info className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{message.message}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}

          <SectionCard title="انتخاب مشتری">
            <div className="space-y-4">
              <FormField
                label="جست‌وجوی مشتری موجود"
                hint="در صورت نبود مشتری مشابه، هر مشتری را می‌توانید جست‌وجو و انتخاب کنید."
              >
                <AsyncSelect
                  instanceId="evaluation-customer-search"
                  isClearable={canManage}
                  isDisabled={!canManage}
                  placeholder="جست‌وجوی نام مشتری یا شرکت..."
                  loadOptions={loadCustomerOptions}
                  value={
                    selectedCustomerId != null
                      ? {
                          value: selectedCustomerId,
                          label: selectedCustomerLabel || `#${selectedCustomerId}`,
                        }
                      : null
                  }
                  onChange={(opt) =>
                    selectCustomer(
                      opt ? Number(opt.value) : null,
                      opt?.label ?? ""
                    )
                  }
                />
              </FormField>

              <button
                type="button"
                disabled={!canManage}
                onClick={() => selectCustomer(null)}
                className={
                  selectedCustomerId === null
                    ? "w-full rounded-xl border-2 border-main-600 bg-main-50 p-4 text-right disabled:cursor-not-allowed"
                    : "w-full rounded-xl border border-gray-200 p-4 text-right hover:border-gray-300 disabled:cursor-not-allowed disabled:opacity-60"
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-900">
                    نگه‌داشتن مشتری جدید
                  </span>
                  {selectedCustomerId === null && (
                    <Badge tone="green">انتخاب شده</Badge>
                  )}
                </div>
                {brief?.new_customer && (
                  <p className="mt-1 text-xs text-gray-500">
                    {brief.new_customer.trade_name ??
                      brief.new_customer.legal_name}
                  </p>
                )}
              </button>

              {(brief?.similar_customers ?? []).length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500">
                    مشتریان مشابه (پیشنهادی)
                  </p>
                  {(brief?.similar_customers ?? []).map((similar) => {
                    const selected =
                      selectedCustomerId === similar.customer.id;
                    const unit = unitFor(similar);
                    return (
                      <div
                        key={similar.customer.id}
                        className={
                          selected
                            ? "rounded-xl border-2 border-main-600 bg-main-50 p-4"
                            : "rounded-xl border border-gray-200 p-4"
                        }
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {similar.customer.trade_name ??
                                similar.customer.legal_name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {similar.customer.legal_name}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                              <span>
                                {enumLabel(
                                  INDUSTRIES,
                                  similar.customer.industry
                                )}
                              </span>
                              <span>·</span>
                              <span>
                                {enumLabel(
                                  ORGANIZATION_SIZES,
                                  similar.customer.organization_size
                                )}
                              </span>
                              <span>·</span>
                              <span>{similar.leads_count ?? 0} لید</span>
                              {similar.last_lead_at && (
                                <>
                                  <span>·</span>
                                  <span>آخرین: {similar.last_lead_at}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <div className="flex flex-wrap gap-1">
                              {similar.match.map((field) => (
                                <Badge key={field} tone="blue">
                                  {MATCH_LABELS[field] ?? field}
                                </Badge>
                              ))}
                            </div>
                            <Button
                              variant={selected ? "primary" : "outline"}
                              size="sm"
                              disabled={!canManage}
                              onClick={() =>
                                selectCustomer(
                                  similar.customer.id,
                                  similar.customer.trade_name ??
                                    similar.customer.legal_name
                                )
                              }
                            >
                              {selected ? "انتخاب شده" : "انتخاب این مشتری"}
                            </Button>
                          </div>
                        </div>

                        {unit && !unit.available && (
                          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                            <span>
                              واحد «
                              {unit.organization_unit_label ??
                                enumLabel(
                                  ORGANIZATIONAL_UNITS,
                                  unit.organization_unit
                                )}
                              » قابل استفاده نیست
                              {unit.reason
                                ? ` (${REASON_LABELS[unit.reason] ?? unit.reason})`
                                : ""}
                              .
                            </span>
                            {unit.assigned_admin?.full_name && (
                              <span>
                                کارشناس: {unit.assigned_admin.full_name}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="mt-3 space-y-1">
                          {similar.units.map((u) => (
                            <div
                              key={u.organization_unit}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs"
                            >
                              <span className="text-gray-700">
                                {u.organization_unit_label ??
                                  enumLabel(
                                    ORGANIZATIONAL_UNITS,
                                    u.organization_unit
                                  )}
                              </span>
                              {u.available ? (
                                <Badge tone="green">آزاد</Badge>
                              ) : (
                                <span className="flex items-center gap-2">
                                  <Badge tone="red">
                                    {REASON_LABELS[u.reason ?? ""] ??
                                      "غیرقابل استفاده"}
                                  </Badge>
                                  {u.assigned_admin?.full_name && (
                                    <span className="text-gray-500">
                                      {u.assigned_admin.full_name}
                                    </span>
                                  )}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </SectionCard>

      {canManage && (
        <>
          <SectionCard title="تخصیص لید *">
            <Select
              instanceId="lead-pool"
              placeholder="انتخاب گروه..."
              options={[...LEAD_POOLS]}
              value={LEAD_POOLS.find((o) => o.value === pool) ?? null}
              onChange={(opt) => setPool(opt?.value ?? "")}
            />
          </SectionCard>

          <SectionCard title="توضیحات ارزیابی">
            <Textarea
              rows={4}
              placeholder="توضیحات تکمیلی ارزیابی لید"
              value={assessmentNotes}
              onChange={(e) => setAssessmentNotes(e.target.value)}
            />
          </SectionCard>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              className="border border-gray-300"
              onClick={() => setRejectOpen(true)}
            >
              رد لید
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={onApprove}
              disabled={!pool || approveInputRequest.isPending}
            >
              {approveInputRequest.isPending ? "در حال تایید..." : "تایید لید"}
            </Button>
          </div>

          <RejectionModal
            open={rejectOpen}
            onClose={() => setRejectOpen(false)}
            title="رد لید"
            reasons={reasons ?? []}
            onSubmit={onReject}
            isLoading={rejectInputRequest.isPending}
          />
        </>
      )}
    </div>
  );
}
