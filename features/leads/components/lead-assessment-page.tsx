"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { AsyncSelect, Select } from "@/components/ui/select";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useInputRequestMutations } from "@/features/input-requests/hooks/use-input-requests";
import { customerService } from "@/features/customers/services/customer.service";
import { LEAD_POOLS } from "@/lib/enums";
import { useLead, useLeadRejectionReasons } from "../hooks/use-leads";
import { LeadInfoSection } from "./lead-info-section";

export function LeadAssessmentPage({ leadId }: { leadId: number }) {
  const router = useRouter();
  const { data: lead, isLoading } = useLead(leadId);
  const { approveInputRequest, rejectInputRequest } = useInputRequestMutations();
  const { data: reasons } = useLeadRejectionReasons();
  const [pool, setPool] = useState("");
  const [existingCustomerId, setExistingCustomerId] = useState<number | null>(
    null
  );
  const [rejectOpen, setRejectOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  // Second leads are evaluated in the CRM queue, not the marketing evaluation.
  useEffect(() => {
    if (lead?.is_second_lead) {
      router.replace("/dashboard/crm/second-leads");
    }
  }, [lead?.is_second_lead, router]);

  const loadCustomerOptions = async (input: string) => {
    const term = input.trim();
    if (term.length < 3) return [];
    const res = await customerService.getList({ search: term, per_page: 20 });
    return (res.data ?? []).map((c) => ({
      value: c.id,
      label: c.trade_name ?? c.legal_name,
    }));
  };

  const onApprove = () => {
    if (!pool) return;
    approveInputRequest.mutate(
      {
        id: leadId,
        payload: { pool, existing_customer_id: existingCustomerId },
      },
      {
        onSuccess: () => {
          toast.success("لید تایید شد");
          setSuccessOpen(true);
        },
        onError: () => toast.error("خطا در تایید لید"),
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
          router.push("/dashboard/marketing/leads");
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

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="ارزیابی لید"
        description={lead.organization_name ?? "بررسی و تایید لید"}
      />

      <LeadInfoSection lead={lead} />

      <div className="space-y-4 rounded-xl border border-gray-200 p-6">
        <FormField label="استخر (Pool) *">
          <Select
            instanceId="lead-pool"
            placeholder="انتخاب استخر..."
            options={[...LEAD_POOLS]}
            value={LEAD_POOLS.find((o) => o.value === pool) ?? null}
            onChange={(opt) => setPool(opt?.value ?? "")}
          />
        </FormField>

        <FormField
          label="اتصال به مشتری موجود (اختیاری)"
          hint="در صورت انتخاب، مشتری خودکار حذف و لید به مشتری انتخابی متصل می‌شود."
        >
          <AsyncSelect
            instanceId="lead-existing-customer"
            isClearable
            placeholder="جست‌وجوی مشتری..."
            loadOptions={loadCustomerOptions}
            value={
              existingCustomerId != null
                ? { value: existingCustomerId, label: `#${existingCustomerId}` }
                : null
            }
            onChange={(opt) =>
              setExistingCustomerId(opt ? Number(opt.value) : null)
            }
          />
        </FormField>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            className="border border-red-200 text-red-600"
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
      </div>

      <RejectionModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="رد لید"
        reasons={reasons ?? []}
        onSubmit={onReject}
        isLoading={rejectInputRequest.isPending}
      />

      <Modal
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
        title="لید با موفقیت ثبت شد"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            {lead.organization_name} با موفقیت در سیستم ثبت شد.
          </p>
          <div className="flex justify-end">
            <Button
              variant="primary"
              onClick={() => router.push("/dashboard/marketing/leads")}
            >
              بازگشت به لیست لیدها
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
