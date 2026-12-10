"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { SectionCard } from "@/components/ui/section-card";
import { Select } from "@/components/ui/select";
import {
  useLead,
  useSecondLeadBrief,
  useSecondLeadMutations,
} from "../hooks/use-leads";
import type { SecondLeadBriefAdmin } from "../types";
import { LeadInfoSection } from "./lead-info-section";

function prospectorLabel(admin: SecondLeadBriefAdmin) {
  return `${admin.full_name ?? `#${admin.id}`} — ${
    admin.completed_leads ?? 0
  } لید تکمیل‌شده`;
}

function negotiatorLabel(admin: SecondLeadBriefAdmin) {
  return `${admin.full_name ?? `#${admin.id}`} — ${
    admin.meetings ?? 0
  } جلسه، ${admin.pre_invoices ?? 0} پیش‌فاکتور، ${admin.sales ?? 0} فروش`;
}

function hasProspectorHistory(admin: SecondLeadBriefAdmin) {
  return Boolean(
    (admin.customer_history?.leads ?? 0) > 0 ||
      (admin.customer_history?.completed_leads ?? 0) > 0
  );
}

function hasNegotiatorHistory(admin: SecondLeadBriefAdmin) {
  return Boolean(
    (admin.customer_history?.meetings ?? 0) > 0 ||
      (admin.customer_history?.pre_invoices ?? 0) > 0 ||
      (admin.customer_history?.sales ?? 0) > 0
  );
}

export function SecondLeadEvaluationPage({ leadId }: { leadId: number }) {
  const router = useRouter();
  const { data: lead, isLoading } = useLead(leadId);
  const { data: briefData, isLoading: briefLoading } =
    useSecondLeadBrief(leadId);
  const { evaluateSecondLead } = useSecondLeadMutations();

  const [prospectorId, setProspectorId] = useState<number | null>(null);
  const [negotiatorId, setNegotiatorId] = useState<number | null>(null);

  const prospectors = briefData?.brief.prospectors ?? [];
  const negotiators = briefData?.brief.negotiators ?? [];

  const prospectorOptions = prospectors.map((p) => ({
    value: p.id,
    label: prospectorLabel(p),
  }));
  const negotiatorOptions = negotiators.map((n) => ({
    value: n.id,
    label: negotiatorLabel(n),
  }));

  const customerProspectorHistory = prospectors.filter(hasProspectorHistory);
  const customerNegotiatorHistory = negotiators.filter(hasNegotiatorHistory);
  const hasCustomerHistory =
    customerProspectorHistory.length > 0 || customerNegotiatorHistory.length > 0;

  const submit = () => {
    if (!prospectorId || !negotiatorId) {
      toast.error("انتخاب پراسپکتور و نگوشیتور الزامی است");
      return;
    }
    evaluateSecondLead.mutate(
      {
        id: leadId,
        payload: { prospector_id: prospectorId, negotiator_id: negotiatorId },
      },
      {
        onSuccess: () => {
          toast.success("لید دوم ارزیابی شد");
          router.push("/dashboard/crm/leads");
        },
        onError: () => toast.error("خطا در ارزیابی لید"),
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
        title="ارزیابی لید دوم"
        description={lead.organization_name ?? "بررسی و ارزیابی لید دوم"}
      />

      <LeadInfoSection lead={lead} />

      {briefLoading ? (
        <div className="flex h-32 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : (
        <>
          <SectionCard title="سابقه این مشتری">
            {!hasCustomerHistory ? (
              <p className="text-sm text-gray-500">
                سابقه‌ای برای این مشتری ثبت نشده است.
              </p>
            ) : (
              <div className="space-y-2">
                {customerProspectorHistory.map((p) => (
                  <div
                    key={`prospector-${p.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-gray-800">
                      پراسپکتور: {p.full_name ?? `#${p.id}`}
                    </span>
                    <span className="text-gray-500">
                      {p.customer_history?.leads ?? 0} لید ·{" "}
                      {p.customer_history?.completed_leads ?? 0} تکمیل‌شده
                      {p.customer_history?.last_activity_at
                        ? ` · آخرین فعالیت: ${p.customer_history.last_activity_at}`
                        : ""}
                    </span>
                  </div>
                ))}
                {customerNegotiatorHistory.map((n) => (
                  <div
                    key={`negotiator-${n.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-gray-800">
                      نگوشیتور: {n.full_name ?? `#${n.id}`}
                    </span>
                    <span className="text-gray-500">
                      {n.customer_history?.meetings ?? 0} جلسه ·{" "}
                      {n.customer_history?.pre_invoices ?? 0} پیش‌فاکتور ·{" "}
                      {n.customer_history?.sales ?? 0} فروش
                      {n.customer_history?.last_activity_at
                        ? ` · آخرین فعالیت: ${n.customer_history.last_activity_at}`
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title="تخصیص لید *">
            <div className="space-y-4">
              <FormField
                label="پراسپکتور *"
                hint="آمار کلی: تعداد لیدهای تکمیل‌شده"
              >
                <Select
                  instanceId="second-lead-prospector"
                  placeholder="انتخاب پراسپکتور..."
                  options={prospectorOptions}
                  value={
                    prospectorOptions.find((o) => o.value === prospectorId) ??
                    null
                  }
                  onChange={(opt) => setProspectorId(opt?.value ?? null)}
                />
              </FormField>
              <FormField
                label="نگوشیتور *"
                hint="آمار کلی: جلسه / پیش‌فاکتور / فروش"
              >
                <Select
                  instanceId="second-lead-negotiator"
                  placeholder="انتخاب نگوشیتور..."
                  options={negotiatorOptions}
                  value={
                    negotiatorOptions.find((o) => o.value === negotiatorId) ??
                    null
                  }
                  onChange={(opt) => setNegotiatorId(opt?.value ?? null)}
                />
              </FormField>
            </div>
          </SectionCard>
        </>
      )}

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push("/dashboard/crm/second-leads")}
        >
          انصراف
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={submit}
          disabled={evaluateSecondLead.isPending}
        >
          {evaluateSecondLead.isPending ? "در حال ارزیابی..." : "تایید و ارزیابی"}
        </Button>
      </div>
    </div>
  );
}
