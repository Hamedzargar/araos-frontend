"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { useDataTableParams, DataTableSearch } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { ActionBox } from "@/components/ui/action-box";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { Textarea } from "@/components/ui/textarea";
import { LEAD_STAGES, enumLabel } from "@/lib/enums";
import { getApiFieldErrors, getApiErrorMessage } from "@/lib/api-error";
import { LeadStageBadge } from "@/features/leads/components/lead-status-badge";
import { LeadSlaCountdown } from "@/features/leads/components/lead-sla-countdown";
import { DiscrepancyReviewButton } from "@/features/leads/components/discrepancy-review-button";
import { hasUnresolvedDiscrepancy } from "@/features/leads/lib/discrepancy";
import { SendToColdModal } from "@/features/sales/components/send-to-cold-modal";
import { useSalesLeadMutations } from "@/features/sales/hooks/use-sales";
import {
  canAccessSalesMeetingsList,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useMySalesMeetings,
  useSalesMeetingMutations,
  useSalesMeetingStats,
} from "../hooks/use-sales-meetings";
import type { SalesMeeting, SalesRequestPreview } from "../types";
import { MeetingPriceInquiryButton } from "./meeting-price-inquiry-button";

const NOTE_SIDE_LABELS: Record<string, string> = {
  marketing: "مارکتینگ",
  sale: "فروش",
  crm: "CRM",
};

const NOTE_SIDE_TONES: Record<string, "blue" | "green" | "gray"> = {
  marketing: "blue",
  sale: "green",
  crm: "gray",
};

function noteStageLabel(stage?: string | null) {
  if (!stage) return null;
  if (stage === "lead_create") return "ثبت لید";
  if (stage === "evaluation") return "ارزیابی";
  return enumLabel(LEAD_STAGES, stage);
}

const LEAD_STAGE_ORDER = [
  "lead",
  "funnel_1_1",
  "funnel_2_1",
  "funnel_2_2",
  "funnel_3",
  "funnel_4",
  "funnel_5",
  "invoiced",
];

const FUNNEL_4_INDEX = LEAD_STAGE_ORDER.indexOf("funnel_4");

const NO_SHOW_WHO = [
  { value: "customer", label: "عدم حضور مشتری" },
  { value: "expert", label: "عدم حضور کارشناس" },
];

export function SalesMeetingsCartable() {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canViewStats = canAccessSalesMeetingsList(permissions);
  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    handlePaginationChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  // sady: فیلتر وضعیت و مرحله فانل برای کارت‌ها و لیست ملاقات‌های من
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [stageFilter, setStageFilter] = useState<string>("");

  const { data, isLoading } = useMySalesMeetings({
    page,
    per_page: perPage,
    search: searchQuery,
    ...(statusFilter === "expired"
      ? { expired: true }
      : statusFilter
        ? { status: statusFilter }
        : {}),
    ...(stageFilter ? { stage: stageFilter } : {}),
  });
  const { data: stats } = useSalesMeetingStats(canViewStats);
  const {
    requestMeeting,
    fetchRequestBrief,
    attendMeeting,
    noShowMeeting,
  } = useSalesMeetingMutations();
  const { rejectLead } = useSalesLeadMutations();

  const [preview, setPreview] = useState<SalesRequestPreview | null>(null);
  const [noShowTarget, setNoShowTarget] = useState<SalesMeeting | null>(null);
  const [coldTarget, setColdTarget] = useState<SalesMeeting | null>(null);
  const [who, setWho] = useState<"customer" | "expert">("customer");
  const [reason, setReason] = useState("");

  const meetings = data?.data ?? [];

  // sady: با تغییر فیلترها صفحه به اول برمی‌گردد
  const resetPage = () => {
    if (pagination.pageIndex !== 0) {
      handlePaginationChange({ ...pagination, pageIndex: 0 });
    }
  };

  const handleStatusChange = (next: string) => {
    setStatusFilter(next);
    setStageFilter("");
    resetPage();
  };

  const handleStageChange = (next: string) => {
    setStageFilter(next);
    setStatusFilter("");
    resetPage();
  };

  const showRequestError = (error: unknown) => {
    const status = (error as { response?: { status?: number } })?.response
      ?.status;
    if (status === 404) {
      toast.error("لیدی در استخر موجود نیست");
      return;
    }
    toast.error(getApiErrorMessage(error, "خطا در دریافت لید"));
  };

  const handleRequest = () => {
    fetchRequestBrief.mutate(undefined, {
      onSuccess: (data) => setPreview(data),
      onError: showRequestError,
    });
  };

  const confirmRequest = () => {
    if (!preview) return;
    requestMeeting.mutate(preview.lead_id, {
      onSuccess: () => {
        toast.success("لید جدید به شما تخصیص یافت");
        setPreview(null);
      },
      onError: (error) => {
        const fieldErrors = getApiFieldErrors(error);
        if (fieldErrors.lead_id) {
          toast.error("این لید در همین لحظه گرفته شد؛ پیش‌نمایش به‌روزرسانی شد");
          fetchRequestBrief.mutate(undefined, {
            onSuccess: (data) => setPreview(data),
            onError: (refreshError) => {
              setPreview(null);
              showRequestError(refreshError);
            },
          });
          return;
        }
        showRequestError(error);
      },
    });
  };

  // sady: ثبت حضور یافت (تکمیل ملاقات + فعال‌سازی تایمر SLA) سپس رفتن به صفحه تکمیل
  const handleAttend = (meeting: SalesMeeting) => {
    attendMeeting.mutate(meeting.id, {
      onSuccess: () => {
        toast.success("حضور یافت ثبت شد");
        router.push(`/dashboard/sales/leads/${meeting.lead_id}/finalize`);
      },
      onError: () => toast.error("ثبت حضور یافت ناموفق بود"),
    });
  };

  const openNoShow = (meeting: SalesMeeting) => {
    setNoShowTarget(meeting);
    setWho("customer");
    setReason("");
  };

  const submitNoShow = () => {
    if (!noShowTarget) return;
    noShowMeeting.mutate(
      {
        id: noShowTarget.id,
        payload: {
          who,
          reason: reason.trim() || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("عدم حضور ثبت شد");
          setNoShowTarget(null);
        },
        onError: () => toast.error("خطا در ثبت عدم حضور"),
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="کارتابل کارشناس فروش"
        description="مدیریت ملاقات‌های مشتری"
      />

      {/* sady: کارت‌های وضعیت و فانل ملاقات‌های من — کلیک روی هر کارت فیلتر را تغییر می‌دهد */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        <StatCard
          label="کل"
          value={stats?.total ?? 0}
          onClick={() => {
            setStatusFilter("");
            setStageFilter("");
            resetPage();
          }}
          active={statusFilter === "" && stageFilter === ""}
        />
        <StatCard
          label="در انتظار ملاقات"
          value={stats?.scheduled ?? 0}
          tone="blue"
          onClick={() => handleStatusChange("scheduled")}
          active={statusFilter === "scheduled"}
        />
        <StatCard
          label="فانل ۳"
          value={stats?.funnel_3 ?? 0}
          tone="blue"
          onClick={() => handleStageChange("funnel_3")}
          active={stageFilter === "funnel_3"}
        />
        <StatCard
          label="فانل ۴"
          value={stats?.funnel_4 ?? 0}
          tone="blue"
          onClick={() => handleStageChange("funnel_4")}
          active={stageFilter === "funnel_4"}
        />
        <StatCard
          label="فاکتور"
          value={stats?.invoiced ?? 0}
          tone="green"
          onClick={() => handleStageChange("invoiced_group")}
          active={stageFilter === "invoiced_group"}
        />
        <StatCard
          label="لغو شده"
          value={stats?.cancelled ?? 0}
          tone="red"
          onClick={() => handleStatusChange("cancelled")}
          active={statusFilter === "cancelled"}
        />
        <StatCard
          label="منقضی شده"
          value={stats?.expired ?? 0}
          tone="red"
          onClick={() => handleStatusChange("expired")}
          active={statusFilter === "expired"}
        />
      </div>

      <ActionBox
        title="دریافت لید به‌صورت دستی"
        description="با کلیک روی این دکمه پیش‌نمایش لید تصادفی را می‌بینید و سپس آن را تایید می‌کنید."
        actionLabel="درخواست لید"
        onAction={handleRequest}
        isPending={fetchRequestBrief.isPending}
      />

      <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <DataTableSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="جست‌وجوی ملاقات‌ها..."
          />
        </div>
        {/* sady: فیلتر مرحله فانل لید */}
        <div className="w-full sm:w-56">
          <Select
            instanceId="sales-meeting-stage-filter"
            isClearable
            placeholder="مرحله فانل"
            options={LEAD_STAGES.filter((option) =>
              ["funnel_3", "funnel_4", "funnel_5"].includes(
                option.value
              )
            )}
            value={
              LEAD_STAGES.find((option) => option.value === stageFilter) ?? null
            }
            onChange={(option) => handleStageChange(option?.value ?? "")}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : meetings.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          ملاقاتی یافت نشد.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {meetings.map((meeting) => {
            const stage = meeting.lead?.stage ?? "";
            const stageIndex = LEAD_STAGE_ORDER.indexOf(stage);
            const beforeFunnel4 =
              stageIndex >= 0 && stageIndex < FUNNEL_4_INDEX;
            // sady: فست‌ترک مرحله «حضور یافت» ندارد و مستقیم وارد Funnel 3 می‌شود
            const isFastTrack = meeting.route === "fast_track";
            const canAct =
              meeting.can_manage !== false &&
              meeting.status === "scheduled" &&
              beforeFunnel4 &&
              !isFastTrack;
            // sady: بعد از ثبت حضور یافت (یا برای فست‌ترک) دکمه «تکمیل اطلاعات» نمایش داده می‌شود
            // در ملاقات‌های completed مقدار can_manage از بک‌اند false است
            const canCompleteInfo =
              beforeFunnel4 &&
              (meeting.status === "completed" ||
                (isFastTrack && meeting.status === "scheduled"));
            const isExpired =
              meeting.lead?.sla_expired === true ||
              meeting.lead?.sla_released_reason === "sla" ||
              (meeting.lead?.sla_deadline != null &&
                new Date(meeting.lead.sla_deadline).getTime() <= Date.now());
            const isCancelled = meeting.lead?.stage === "cancelled";
            // sady: در پیش‌فاکتور دکمه ارسال به استخر سرد حذف می‌شود
            const isColdCandidate =
              isCancelled ||
              (isExpired && stage === "funnel_3" && meeting.status === "completed");
            const discrepancyLocked = hasUnresolvedDiscrepancy(meeting.lead);
            return (
              <div
                key={meeting.id}
                className="space-y-4 rounded-xl border border-gray-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {meeting.lead?.full_name ?? `لید #${meeting.lead_id}`}
                    </p>
                    <p className="text-xs text-gray-500">
                      {meeting.lead?.organization_name ?? "—"}
                    </p>
                  </div>
                  {/* sady: شمارش معکوس کنار بج فانل در همان ردیف */}
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    {/* sady: تا ثبت حضور یافت، بج فانل ۳ نمایش داده نشود (به‌جز فست‌ترک) */}
                    {!(
                      meeting.status === "scheduled" &&
                      stage === "funnel_3" &&
                      meeting.route !== "fast_track"
                    ) && <LeadStageBadge stage={meeting.lead?.stage} />}
                    {meeting.lead?.information_discrepancy && (
                      <Badge
                        tone={
                          meeting.lead.information_discrepancy_status ===
                          "confirmed"
                            ? "red"
                            : "amber"
                        }
                      >
                        {meeting.lead.information_discrepancy_status ===
                        "confirmed"
                          ? "مغایرت تأیید شد"
                          : "مغایرت"}
                      </Badge>
                    )}
                    <LeadSlaCountdown
                      deadline={meeting.lead?.sla_deadline}
                      releasedReason={meeting.lead?.sla_released_reason}
                      slaMinutes={meeting.lead?.sla_minutes}
                    />
                    {isColdCandidate && <Badge tone="blue">کولد</Badge>}
                  </div>
                </div>

                {/* sady: جداکننده اطلاعات ملاقات با خط عمودی */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                  {meeting.schedule_label ? (
                    <span>{meeting.schedule_label}</span>
                  ) : (
                    <>
                      <span>{meeting.date ?? "—"}</span>
                      <span className="h-3 w-px bg-gray-300" />
                      <span>ساعت {meeting.time ?? "—"}</span>
                    </>
                  )}
                  <span className="h-3 w-px bg-gray-300" />
                  <span>{meeting.expert?.full_name ?? "—"}</span>
                  {meeting.route_label &&
                    meeting.route_label !== meeting.schedule_label && (
                      <>
                        <span className="h-3 w-px bg-gray-300" />
                        <span>{meeting.route_label}</span>
                      </>
                    )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>درصد تکمیل</span>
                    <span>{meeting.completion_percent ?? 0}%</span>
                  </div>
                  <Progress value={meeting.completion_percent ?? 0} />
                </div>

                {meeting.notes && meeting.notes.length > 0 && (
                  <div className="space-y-2 border-t border-gray-100 pt-3">
                    {meeting.notes.map((note) => (
                      <div
                        key={note.id}
                        className="space-y-1 rounded-lg bg-gray-50 p-2 text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          {note.side && (
                            <Badge tone={NOTE_SIDE_TONES[note.side] ?? "gray"}>
                              {NOTE_SIDE_LABELS[note.side] ?? note.side}
                              {noteStageLabel(note.stage) && (
                                <span dir="ltr">
                                  {" · "}
                                  {noteStageLabel(note.stage)}
                                </span>
                              )}
                            </Badge>
                          )}
                          {note.lead_code && (
                            <span className="font-mono text-[10px] text-gray-500">
                              کد پیش‌فاکتور: {note.lead_code}
                            </span>
                          )}
                          <span className="text-gray-500">
                            {note.author ?? "—"}
                          </span>
                        </div>
                        <p className="text-gray-700">{note.body}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  {meeting.lead?.lead_code ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-700">
                      کد پیش‌فاکتور: {meeting.lead.lead_code}
                      <CopyButton
                        value={meeting.lead.lead_code}
                        label="کپی کد پیش‌فاکتور"
                      />
                    </span>
                  ) : (
                    <span />
                  )}
                  {/* sady: ترتیب دکمه‌ها — نتایج استعلام کالا، جزییات، تکمیل اطلاعات/حضور یافت */}
                  <div className="flex flex-wrap items-center gap-2">
                    {discrepancyLocked ? (
                      <DiscrepancyReviewButton
                        leadId={meeting.lead_id}
                        href={`/dashboard/sales/leads/${meeting.lead_id}`}
                        className="min-w-28 px-6"
                      />
                    ) : (
                      <>
                        <MeetingPriceInquiryButton leadId={meeting.lead_id} />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="min-w-28 border border-gray-300 px-6"
                          onClick={() =>
                            router.push(`/dashboard/sales/leads/${meeting.lead_id}`)
                          }
                        >
                          جزئیات
                        </Button>
                        {canAct ? (
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={attendMeeting.isPending}
                            onClick={() => handleAttend(meeting)}
                          >
                            حضور یافت
                          </Button>
                        ) : canCompleteInfo ? (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() =>
                              router.push(
                                `/dashboard/sales/leads/${meeting.lead_id}/finalize`
                              )
                            }
                          >
                            تکمیل اطلاعات
                          </Button>
                        ) : null}
                        {canAct && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="border border-red-200 text-red-600"
                            onClick={() => openNoShow(meeting)}
                          >
                            عدم ملاقات
                          </Button>
                        )}
                        {isColdCandidate && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="border border-red-200 text-red-600"
                            onClick={() => setColdTarget(meeting)}
                          >
                            لغو و ارسال به استخر سرد
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={!!preview}
        onClose={() => {
          if (!requestMeeting.isPending) setPreview(null);
        }}
        title="پیش‌نمایش درخواست جلسه"
        description={preview ? `شناسه لید: ${preview.lead_id}` : undefined}
      >
        {preview && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="blue">{preview.brief.type_label}</Badge>
              {preview.brief.date && (
                <span className="text-xs text-gray-600">
                  تاریخ: {preview.brief.date}
                </span>
              )}
              {preview.brief.time && (
                <span className="text-xs text-gray-600">
                  ساعت: {preview.brief.time}
                </span>
              )}
            </div>

            {preview.brief.address && (
              <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-700">
                <span className="font-medium text-gray-900">آدرس: </span>
                {preview.brief.address}
              </div>
            )}

            <p className="rounded-lg border border-main-100 bg-main-50 p-3 text-sm leading-relaxed text-gray-800">
              {preview.brief.text}
            </p>

            <p className="text-[11px] text-gray-400">
              این پیش‌نمایش لید را رزرو نمی‌کند؛ با تایید، همین لید به شما
              اختصاص داده می‌شود.
            </p>

            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button
                variant="ghost"
                className="border border-gray-300"
                disabled={requestMeeting.isPending}
                onClick={() => setPreview(null)}
              >
                انصراف
              </Button>
              <Button
                variant="primary"
                disabled={requestMeeting.isPending}
                onClick={confirmRequest}
              >
                {requestMeeting.isPending
                  ? "در حال دریافت..."
                  : "تایید و دریافت لید"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <SendToColdModal
        open={!!coldTarget}
        onClose={() => setColdTarget(null)}
        description={coldTarget?.lead?.full_name ?? undefined}
        isLoading={rejectLead.isPending}
        onSubmit={(payload) => {
          if (!coldTarget) return;
          rejectLead.mutate(
            { leadId: coldTarget.lead_id, payload },
            {
              onSuccess: () => {
                toast.success("لید به استخر سرد منتقل شد");
                setColdTarget(null);
              },
              onError: (error) =>
                toast.error(
                  getApiErrorMessage(error, "خطا در ارسال به استخر سرد")
                ),
            }
          );
        }}
      />

      <Modal
        open={!!noShowTarget}
        onClose={() => setNoShowTarget(null)}
        title="ثبت عدم حضور"
        description={noShowTarget?.lead?.full_name ?? undefined}
      >
        <div className="space-y-4">
          <FormField label="چه کسی حاضر نشد؟">
            <Select
              instanceId="meeting-no-show-who"
              options={NO_SHOW_WHO}
              value={NO_SHOW_WHO.find((o) => o.value === who) ?? null}
              onChange={(opt) =>
                setWho((opt?.value as "customer" | "expert") ?? "customer")
              }
            />
          </FormField>
          <FormField label="دلیل / توضیحات عدم حضور">
            <Textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button variant="ghost" onClick={() => setNoShowTarget(null)}>
              انصراف
            </Button>
            <Button
              variant="primary"
              onClick={submitNoShow}
              disabled={noShowMeeting.isPending}
            >
              ثبت
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
