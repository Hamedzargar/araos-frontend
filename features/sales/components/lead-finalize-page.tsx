"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { InfoRow } from "@/components/ui/info-row";
import { Input } from "@/components/ui/input";
import { PriceInput } from "@/components/ui/price-input";
import { SectionCard } from "@/components/ui/section-card";
import { Select } from "@/components/ui/select";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useBundles } from "@/features/bundles/hooks/use-bundles";
import { LeadInfoSection } from "@/features/leads/components/lead-info-section";
import {
  useLead,
  useLeadRejectionReasons,
} from "@/features/leads/hooks/use-leads";
import { useMeetingSchedule, useSalesLeadMutations } from "../hooks/use-sales";
import type { SalesRequestedProduct } from "../services/sales.service";

export function LeadFinalizePage({ leadId }: { leadId: number }) {
  const router = useRouter();
  const { data: lead, isLoading } = useLead(leadId);
  const { data: schedule } = useMeetingSchedule(leadId);
  const { data: reasons } = useLeadRejectionReasons();
  const { data: bundlesData } = useBundles({ per_page: 1000 });
  const { saveFinalInfo, saveProducts, finalizeLead, rejectLead } =
    useSalesLeadMutations();

  const [hydrated, setHydrated] = useState(false);
  const [totalBudget, setTotalBudget] = useState("");
  const [purchaseVolume, setPurchaseVolume] = useState("");
  const [products, setProducts] = useState<SalesRequestedProduct[]>([]);
  const [rejectOpen, setRejectOpen] = useState(false);

  if (lead && !hydrated) {
    setHydrated(true);
    setTotalBudget(lead.total_budget != null ? String(lead.total_budget) : "");
    setPurchaseVolume(
      lead.purchase_volume != null ? String(lead.purchase_volume) : ""
    );
    setProducts(
      (lead.bundles ?? []).map((b) => ({
        bundle_id: b.bundle_id,
        quantity: b.quantity,
        bundle_needed_date: b.bundle_needed_date ?? "",
      }))
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!lead) return null;

  const bundleOptions = (bundlesData?.data ?? []).map((b) => ({
    value: b.id,
    label: b.name,
  }));

  const handleSaveFinalInfo = () => {
    const budget = Number(totalBudget);
    const volume = Number(purchaseVolume);
    if (!totalBudget || !purchaseVolume || Number.isNaN(budget) || Number.isNaN(volume)) {
      toast.error("بودجه و حجم خرید الزامی است");
      return;
    }
    saveFinalInfo.mutate(
      { leadId, payload: { total_budget: budget, purchase_volume: volume } },
      {
        onSuccess: () => toast.success("اطلاعات نهایی ذخیره شد"),
        onError: () => toast.error("خطا در ذخیره اطلاعات"),
      }
    );
  };

  const handleSaveProducts = () => {
    const valid = products.filter((p) => p.bundle_id > 0);
    saveProducts.mutate(
      {
        leadId,
        payload: {
          requested_products: valid.map((p) => ({
            bundle_id: p.bundle_id,
            quantity: p.quantity,
            bundle_needed_date: p.bundle_needed_date || null,
          })),
        },
      },
      {
        onSuccess: () => toast.success("محصولات ذخیره شد"),
        onError: () => toast.error("خطا در ذخیره محصولات"),
      }
    );
  };

  const handleFinalize = () => {
    finalizeLead.mutate(leadId, {
      onSuccess: (updated) => {
        toast.success("فروش نهایی شد");
        const code = updated?.pre_invoice_code;
        router.push(
          code
            ? `/dashboard/sales/meetings?code=${encodeURIComponent(code)}`
            : "/dashboard/sales/meetings"
        );
      },
      onError: () => toast.error("اطلاعات ناقص است یا خطایی رخ داد"),
    });
  };

  const handleReject = (reasonId: number, notes: string) => {
    rejectLead.mutate(
      {
        leadId,
        payload: {
          rejection_reason_id: reasonId,
          rejection_notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("لید رد شد");
          setRejectOpen(false);
          router.push("/dashboard/sales/meetings");
        },
        onError: () => toast.error("خطا در رد لید"),
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="نهایی‌سازی فروش"
        description={lead.organization_name ?? lead.full_name ?? undefined}
      />

      <LeadInfoSection lead={lead} />

      {(schedule?.suggested_date ||
        schedule?.suggested_time ||
        schedule?.customer_address ||
        schedule?.showroom_slot_id) && (
        <SectionCard title="زمان بازدید">
          {schedule?.showroom_slot_id && (
            <InfoRow label="بازدید شوروم" value="ثبت شده" />
          )}
          <InfoRow label="تاریخ پیشنهادی" value={schedule?.suggested_date} />
          <InfoRow label="ساعت پیشنهادی" value={schedule?.suggested_time} />
          <InfoRow label="آدرس" value={schedule?.customer_address} />
        </SectionCard>
      )}

      <SectionCard title="بودجه و حجم خرید">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="بودجه کل *">
            <PriceInput
              placeholder="مثال: ۳,۰۰۰,۰۰۰"
              value={totalBudget}
              onValueChange={setTotalBudget}
            />
          </FormField>
          <FormField label="حجم خرید *">
            <Input
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={purchaseVolume}
              onChange={(e) => setPurchaseVolume(e.target.value)}
            />
          </FormField>
        </div>
        <div className="mt-4 flex justify-end">
          <Button
            variant="primary"
            size="sm"
            onClick={handleSaveFinalInfo}
            disabled={saveFinalInfo.isPending}
          >
            {saveFinalInfo.isPending ? "در حال ذخیره..." : "ذخیره اطلاعات"}
          </Button>
        </div>
      </SectionCard>

      <SectionCard title="محصولات">
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              className="border border-gray-300"
              onClick={() =>
                setProducts((prev) => [
                  ...prev,
                  { bundle_id: 0, quantity: 1, bundle_needed_date: "" },
                ])
              }
            >
              <Plus className="h-4 w-4" />
              محصول جدید
            </Button>
          </div>

          {products.length === 0 ? (
            <p className="text-sm text-gray-500">محصولی ثبت نشده است.</p>
          ) : (
            products.map((product, index) => (
              <div
                key={index}
                className="space-y-3 rounded-lg border border-gray-100 p-3"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField label="انتخاب محصول *">
                    <Select
                      instanceId={`finalize-product-${index}`}
                      placeholder="انتخاب کنید..."
                      options={bundleOptions}
                      value={
                        bundleOptions.find(
                          (o) => o.value === product.bundle_id
                        ) ?? null
                      }
                      onChange={(opt) =>
                        setProducts((prev) =>
                          prev.map((p, i) =>
                            i === index
                              ? { ...p, bundle_id: opt?.value ?? 0 }
                              : p
                          )
                        )
                      }
                    />
                  </FormField>
                  <FormField label="تعداد *">
                    <Input
                      type="number"
                      dir="ltr"
                      value={product.quantity}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((p, i) =>
                            i === index
                              ? { ...p, quantity: Number(e.target.value) || 1 }
                              : p
                          )
                        )
                      }
                    />
                  </FormField>
                </div>
                <FormField label="تاریخ نیاز به محصول">
                  <DateField
                    value={product.bundle_needed_date ?? ""}
                    onChange={(value) =>
                      setProducts((prev) =>
                        prev.map((p, i) =>
                          i === index
                            ? { ...p, bundle_needed_date: value }
                            : p
                        )
                      )
                    }
                  />
                </FormField>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setProducts((prev) => prev.filter((_, i) => i !== index))
                    }
                    className="text-red-500 hover:text-red-700"
                    aria-label="حذف محصول"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}

          <div className="flex justify-end">
            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveProducts}
              disabled={saveProducts.isPending}
            >
              {saveProducts.isPending ? "در حال ذخیره..." : "ذخیره محصولات"}
            </Button>
          </div>
        </div>
      </SectionCard>

      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          className="border border-red-200 text-red-600"
          onClick={() => setRejectOpen(true)}
        >
          رد لید
        </Button>
        <Button
          variant="primary"
          onClick={handleFinalize}
          disabled={finalizeLead.isPending}
        >
          {finalizeLead.isPending ? "در حال نهایی‌سازی..." : "نهایی‌سازی"}
        </Button>
      </div>

      <RejectionModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="رد لید"
        reasons={reasons ?? []}
        onSubmit={handleReject}
        isLoading={rejectLead.isPending}
      />
    </div>
  );
}
