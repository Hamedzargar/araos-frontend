"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Info, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { AsyncSelect, Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { customerService } from "@/features/customers/services/customer.service";
import { LeadInfoSection } from "@/features/leads/components/lead-info-section";
import { DiscrepancyReviewCard } from "@/features/leads/components/discrepancy-review-card";
import { DiscrepancyReviewButton } from "@/features/leads/components/discrepancy-review-button";
import { hasUnresolvedDiscrepancy } from "@/features/leads/lib/discrepancy";
import { useLeadRejectionReasons } from "@/features/leads/hooks/use-leads";
import { leadService } from "@/features/leads/services/lead.service";
import { NegotiatorSelect } from "@/features/sales-meetings/components/negotiator-select";
import {
  canManageInputRequests,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  INDUSTRIES,
  LEAD_POOLS,
  LEAD_STAGES,
  ORGANIZATIONAL_UNITS,
  enumLabel,
} from "@/lib/enums";
import {
  useInputRequestBrief,
  useInputRequestMutations,
} from "../hooks/use-input-requests";
import type { EvaluationAction } from "../services/input-request.service";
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

// sady: ترجمه مرحله یادداشت برای نمایش فارسی در تاریخچه
function noteStageLabel(stage?: string | null) {
  if (!stage) return null;
  if (stage === "lead_create") return "ثبت لید";
  if (stage === "evaluation") return "ارزیابی";
  return enumLabel(LEAD_STAGES, stage);
}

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
  const [pool, setPool] = useState("first_pool");
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(
    null
  );
  const [selectedCustomerLabel, setSelectedCustomerLabel] = useState("");
  const [assessmentNotes, setAssessmentNotes] = useState("");
  const [rejectOpen, setRejectOpen] = useState(false);
  const [teamLeadOpen, setTeamLeadOpen] = useState(false);
  const [selectedTeamLeadId, setSelectedTeamLeadId] = useState<number | null>(
    null
  );

  const leadUnit =
    lead?.organizational_unit ?? brief?.lead.organizational_unit ?? null;
  const selectedSimilar = brief?.similar_customers.find(
    (similar) => similar.customer.id === selectedCustomerId
  );
  const selectedUnitNegotiator =
    selectedSimilar?.units.find((unit) => unit.organization_unit === leadUnit)
      ?.negotiator ?? null;
  const defaultNegotiator = selectedCustomerId
    ? selectedUnitNegotiator
    : brief?.negotiator ?? null;
  const showNegotiator =
    Boolean(defaultNegotiator) ||
    Boolean(selectedSimilar) ||
    Boolean(brief?.negotiator);
  const [negotiatorId, setNegotiatorId] = useState<number | null>(null);
  const [prevDefaultNegotiatorId, setPrevDefaultNegotiatorId] = useState<
    number | null
  >(null);

  if ((defaultNegotiator?.id ?? null) !== prevDefaultNegotiatorId) {
    setPrevDefaultNegotiatorId(defaultNegotiator?.id ?? null);
    setNegotiatorId(defaultNegotiator?.id ?? null);
  }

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

  const runAction = async (
    action: EvaluationAction,
    extra?: { team_lead_id?: number }
  ) => {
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
          action,
          pool: action === "crm_cartable" ? undefined : pool,
          existing_customer_id: selectedCustomerId ?? undefined,
          negotiator_id: negotiatorId ?? undefined,
          ...extra,
        },
      },
      {
        onSuccess: () => {
          const messages: Record<EvaluationAction, string> = {
            assign_specialist: "لید تایید و به کارشناس مارکتینگ تخصیص یافت",
            team_lead: "لید به تیم لید مارکتینگ ارسال شد",
            random_pool: "لید به استخر برداشت رندم ارسال شد",
            crm_cartable: "لید به کارتابل CRM ارجاع شد",
          };
          toast.success(messages[action]);
          setTeamLeadOpen(false);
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
            err.response?.data?.errors?.action?.[0] ??
            err.response?.data?.errors?.organization_unit?.[0] ??
            err.response?.data?.error?.message ??
            err.response?.data?.message ??
            "خطا در ارزیابی لید";
          toast.error(message);
        },
      }
    );
  };

  const onReject = (
    reasonId: number,
    notes: string,
    destination?: string
  ) => {
    rejectInputRequest.mutate(
      {
        id: leadId,
        payload: {
          rejection_reason_id: reasonId,
          rejection_notes: notes || undefined,
          destination:
            destination === "cold_pool" || destination === "death_pool"
              ? destination
              : undefined,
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
        title="ارزیابی لید و مشتری"
        description="ارزیابی لیدها و مشتریان وارد شده در سیستم"
      />

      <DiscrepancyReviewCard lead={lead} />

      <LeadInfoSection lead={lead} />

      {/* sady: تاریخچه یادداشت‌های لید در صفحه جزییات ارزیابی */}
      <SectionCard title="تاریخچه یادداشت‌ها">
        {notes.length === 0 ? (
          <p className="text-sm text-gray-500">یادداشتی ثبت نشده است.</p>
        ) : (
          <div className="space-y-3">
            {[...notes]
              .sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
              .map((note) => (
                <div
                  key={note.id}
                  className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs"
                >
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[10px] text-gray-500">
                    <span className="font-medium text-gray-600">
                      {note.author?.full_name ?? "—"}
                    </span>
                    <span>{note.created_at ?? ""}</span>
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed text-gray-800">
                    {note.body}
                  </p>
                  {(note.side || note.stage || note.context) && (
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {note.side && (
                        <Badge tone={note.side === "sale" ? "green" : "blue"}>
                          {note.side === "sale"
                            ? "فروش"
                            : note.side === "crm"
                              ? "CRM"
                              : "مارکتینگ"}
                        </Badge>
                      )}
                      {(note.stage || note.context) && (
                        <Badge tone="gray">
                          {noteStageLabel(note.stage ?? note.context)}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </SectionCard>

      {canManage && (
        <>
          {/* sady: بخش تخصیص لید هاید شد */}

          <SectionCard title="تصمیم ارزیابی">
            <div className="space-y-3">
              <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
                <span className="text-gray-500">کارشناس مارکتینگ متصل: </span>
                {brief?.marketing_specialist ? (
                  <span className="font-bold text-gray-800">
                    {brief.marketing_specialist.full_name ?? `#${brief.marketing_specialist.id}`}
                  </span>
                ) : (
                  <span className="font-bold text-amber-700">ندارد</span>
                )}
              </div>

              <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-gray-500">ارجاع به کارتابل CRM: </span>
                  {brief?.crm_referral?.eligible ? (
                    <span className="font-bold text-green-700">
                      مجاز — کارشناس CRM:{" "}
                      {brief.crm_referral.crm_specialist?.full_name ??
                        (brief.crm_referral.crm_specialist?.id
                          ? `#${brief.crm_referral.crm_specialist.id}`
                          : "ثبت نشده")}
                    </span>
                  ) : (
                    <span className="font-bold text-amber-700">
                      غیرمجاز — کارشناس CRM:{" "}
                      {brief?.crm_referral?.crm_specialist?.full_name ??
                        (brief?.crm_referral?.crm_specialist?.id
                          ? `#${brief.crm_referral.crm_specialist.id}`
                          : "ثبت نشده")}
                    </span>
                  )}
                </div>
                {!brief?.crm_referral?.eligible &&
                  (brief?.crm_referral?.messages ?? []).length > 0 && (
                    <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-amber-700">
                      {brief?.crm_referral?.messages.map((message, index) => (
                        <li key={`${message.code}-${index}`}>{message.message}</li>
                      ))}
                    </ul>
                  )}
              </div>
            </div>
          </SectionCard>

          {showNegotiator && (
            <SectionCard title="کارشناس فروش">
              <FormField
                label="کارشناس فروش"
                hint={
                  <span className="text-[10px] font-normal text-gray-400">
                    پیش‌فرض کارشناس فروش فعلی مشتری در این واحد سازمانی است و قابل تغییر است.
                  </span>
                }
              >
                <NegotiatorSelect
                  instanceId="evaluation-negotiator"
                  value={negotiatorId}
                  onChange={setNegotiatorId}
                  placeholder="انتخاب کارشناس فروش..."
                />
              </FormField>
            </SectionCard>
          )}

          <SectionCard title="توضیحات ارزیابی">
            <Textarea
              rows={4}
              placeholder="توضیحات تکمیلی ارزیابی لید"
              value={assessmentNotes}
              onChange={(e) => setAssessmentNotes(e.target.value)}
            />
          </SectionCard>

          {hasUnresolvedDiscrepancy(lead) ? (
            <div className="flex justify-end">
              <DiscrepancyReviewButton lead={lead} />
            </div>
          ) : (
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                className="border border-red-200 text-red-600"
                onClick={() => setRejectOpen(true)}
                disabled={approveInputRequest.isPending}
              >
                رد لید
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => runAction("assign_specialist")}
                disabled={
                  !brief?.available_actions?.assign_specialist ||
                  approveInputRequest.isPending
                }
              >
                تایید و تخصیص به کارشناس
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelectedTeamLeadId(null);
                  setTeamLeadOpen(true);
                }}
                disabled={
                  !brief?.available_actions?.team_lead ||
                  approveInputRequest.isPending
                }
              >
                ارسال به تیم لید
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => runAction("random_pool")}
                disabled={
                  !brief?.available_actions?.random_pool ||
                  approveInputRequest.isPending
                }
              >
                ارسال به استخر برداشت رندم
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => runAction("crm_cartable")}
                disabled={
                  !brief?.available_actions?.crm_cartable ||
                  approveInputRequest.isPending
                }
              >
                ارسال به کارتابل CRM
              </Button>
            </div>
          )}

          <RejectionModal
            open={rejectOpen}
            onClose={() => setRejectOpen(false)}
            title="رد لید"
            reasons={reasons ?? []}
            onSubmit={onReject}
            isLoading={rejectInputRequest.isPending}
            destinations={[
              { value: "cold_pool", label: "استخر سرد" },
              { value: "death_pool", label: "استخر مرگ" },
            ]}
            destinationLabel="مقصد رد *"
          />

          <Modal
            open={teamLeadOpen}
            onClose={() => setTeamLeadOpen(false)}
            title="ارسال به تیم لید مارکتینگ"
          >
            <div className="space-y-4">
              <FormField label="انتخاب تیم لید *">
                <Select
                  instanceId="team-lead-select"
                  placeholder="انتخاب تیم لید..."
                  options={(brief?.team_leads ?? []).map((teamLead) => ({
                    value: teamLead.id,
                    label: teamLead.full_name ?? `#${teamLead.id}`,
                  }))}
                  value={
                    (brief?.team_leads ?? [])
                      .map((teamLead) => ({
                        value: teamLead.id,
                        label: teamLead.full_name ?? `#${teamLead.id}`,
                      }))
                      .find((option) => option.value === selectedTeamLeadId) ??
                    null
                  }
                  onChange={(option) =>
                    setSelectedTeamLeadId(
                      option ? Number(option.value) : null
                    )
                  }
                  noOptionsMessage="تیم لید فعالی یافت نشد"
                />
              </FormField>
              <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
                <Button
                  variant="ghost"
                  className="border border-zinc-900 bg-white text-zinc-900"
                  onClick={() => setTeamLeadOpen(false)}
                >
                  انصراف
                </Button>
                <Button
                  variant="primary"
                  disabled={!selectedTeamLeadId || approveInputRequest.isPending}
                  onClick={() =>
                    selectedTeamLeadId &&
                    runAction("team_lead", { team_lead_id: selectedTeamLeadId })
                  }
                >
                  {approveInputRequest.isPending
                    ? "در حال ارسال..."
                    : "ارسال به تیم لید"}
                </Button>
              </div>
            </div>
          </Modal>
        </>
      )}

      {/* sady: بخش هشدارهای ارزیابی هاید شد */}

          {/* sady: بخش انتخاب مشتری هاید شد */}

    </div>
  );
}
