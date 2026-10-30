"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Copy, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { useDataTableParams, DataTableSearch } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { ActionBox } from "@/components/ui/action-box";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useLeadRejectionReasons } from "@/features/leads/hooks/use-leads";
import { useSalesLeadMutations } from "@/features/sales/hooks/use-sales";
import {
  useMySalesMeetings,
  useSalesMeetingMutations,
  useSalesMeetingStats,
} from "../hooks/use-sales-meetings";
import type { SalesMeeting } from "../types";

const FINALIZED_STATUSES = ["completed", "customer_no_show", "expert_no_show"];

export function SalesMeetingsCartable() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const codeParam = searchParams.get("code");
  const { page, perPage, searchQuery, searchTerm, setSearchTerm } =
    useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useMySalesMeetings({
    page,
    per_page: perPage,
    search: searchQuery,
  });
  const { data: stats } = useSalesMeetingStats();
  const { requestMeeting } = useSalesMeetingMutations();
  const { rejectLead } = useSalesLeadMutations();
  const { data: reasons } = useLeadRejectionReasons();

  const [rejectTarget, setRejectTarget] = useState<SalesMeeting | null>(null);
  const [preInvoiceTarget, setPreInvoiceTarget] = useState<SalesMeeting | null>(
    null
  );

  const meetings = data?.data ?? [];

  // Opened from a meeting card, or auto-opened after the finalize redirect (?code=).
  const codeModal = preInvoiceTarget?.lead?.pre_invoice_code ?? codeParam;

  const closeCodeModal = () => {
    setPreInvoiceTarget(null);
    if (codeParam) router.replace("/dashboard/sales/meetings");
  };

  const handleCopyPreInvoice = async () => {
    if (!codeModal) return;
    try {
      await navigator.clipboard.writeText(codeModal);
      toast.success("کد پیش‌فاکتور کپی شد");
    } catch {
      toast.error("کپی ناموفق بود");
    }
  };

  const handleRequest = () => {
    requestMeeting.mutate(undefined, {
      onSuccess: () => toast.success("لید جدید به شما تخصیص یافت"),
      onError: () => toast.error("لیدی در استخر پایه موجود نیست"),
    });
  };

  const handleReject = (reasonId: number, notes: string) => {
    if (!rejectTarget) return;
    rejectLead.mutate(
      {
        leadId: rejectTarget.lead_id,
        payload: {
          rejection_reason_id: reasonId,
          rejection_notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("لید رد شد");
          setRejectTarget(null);
        },
        onError: () => toast.error("خطا در رد لید"),
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="کارتابل کارشناس فروش"
        description="مدیریت ملاقات‌های مشتری"
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <StatCard
          label="در انتظار تصمیم"
          value={stats?.pending_decision ?? 0}
          tone="amber"
        />
        <StatCard
          label="ملاقات‌های انجام شده"
          value={stats?.completed ?? 0}
          tone="green"
        />
        <StatCard
          label="عدم حضور مشتری"
          value={stats?.customer_no_show ?? 0}
          tone="red"
        />
        <StatCard
          label="عدم حضور کارشناس"
          value={stats?.expert_no_show ?? 0}
          tone="red"
        />
      </div>

      <ActionBox
        title="دریافت لید به‌صورت دستی"
        description="با کلیک روی این دکمه یک لید به‌صورت تصادفی شما اختصاص داده می‌شود."
        actionLabel="درخواست لید"
        onAction={handleRequest}
        isPending={requestMeeting.isPending}
      />

      <div className="border-b border-gray-200 pb-4">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی ملاقات‌ها..."
        />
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
            const isFinalized = FINALIZED_STATUSES.includes(
              meeting.status ?? ""
            );
            const isPreInvoice = meeting.status === "pre_invoice";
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
                  <span className="text-xs text-gray-500">
                    {meeting.expert?.full_name ?? "—"}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>درصد تکمیل</span>
                    <span>{meeting.completion_percent ?? 0}%</span>
                  </div>
                  <Progress value={meeting.completion_percent ?? 0} />
                </div>

                <div className="flex justify-end gap-2">
                  {isPreInvoice ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setPreInvoiceTarget(meeting)}
                    >
                      کد لید
                    </Button>
                  ) : isFinalized ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="border border-gray-300"
                      onClick={() =>
                        router.push(`/dashboard/sales/leads/${meeting.lead_id}`)
                      }
                    >
                      جزئیات
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="border border-red-200 text-red-600"
                        onClick={() => setRejectTarget(meeting)}
                      >
                        عدم ملاقات
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          router.push(
                            `/dashboard/sales/leads/${meeting.lead_id}/finalize`
                          )
                        }
                      >
                        حضور یافت
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <RejectionModal
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="رد لید"
        reasons={reasons ?? []}
        onSubmit={handleReject}
        isLoading={rejectLead.isPending}
      />

      <Modal
        open={!!codeModal}
        onClose={closeCodeModal}
        title="کد یک بار مصرف"
        size="lg"
      >
        <div className="space-y-4">
          <p className="text-center text-sm text-gray-500">
            کد یک بار مصرف پیش‌فاکتور را کپی کنید
          </p>
          <button
            type="button"
            onClick={handleCopyPreInvoice}
            disabled={!codeModal}
            className="group mx-auto flex w-fit items-center justify-center gap-4 rounded-xl bg-gray-100 px-8 py-10 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <code
              dir="ltr"
              className="text-2xl font-bold tracking-[0.3em] text-gray-900"
            >
              {codeModal ?? "—"}
            </code>
            <Copy className="h-5 w-5 text-gray-500 transition-colors group-hover:text-gray-700" />
          </button>
        </div>
      </Modal>
    </div>
  );
}
