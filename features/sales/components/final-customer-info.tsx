"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/ui/section-card";
import { Select } from "@/components/ui/select";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useLead } from "@/features/leads/hooks/use-leads";
import { LeadInfoSection } from "@/features/leads/components/lead-info-section";
import { LeadNotesTimeline } from "@/features/leads/components/lead-notes-timeline";
import { LeadNotesFeed } from "@/features/leads/components/lead-notes-feed";
import { useBundles } from "@/features/bundles/hooks/use-bundles";
import { useFinalCustomerInfo, useSalesMutations } from "../hooks/use-sales";
import type { FinalCustomerInfo, RequestedProduct } from "../types";

type InfoTab = "info" | "notes";

const TABS: readonly TabItem<InfoTab>[] = [
  { key: "info", label: "تکمیل اطلاعات" },
  { key: "notes", label: "تاریخچه یادداشت‌ها" },
];

interface InfoFormValues {
  total_budget: string;
  purchase_volume: string;
  need_description: string;
}

export function FinalCustomerInfoPage({ leadId }: { leadId: number }) {
  const router = useRouter();
  const { data: lead } = useLead(leadId);
  const { data: info, isLoading } = useFinalCustomerInfo(leadId);
  const { completeLead } = useSalesMutations(leadId);
  const { data: bundlesData } = useBundles({ per_page: 1000 });
  const [tab, setTab] = useState<InfoTab>("info");
  const [products, setProducts] = useState<RequestedProduct[]>([]);
  const [prevInfo, setPrevInfo] = useState<FinalCustomerInfo | undefined>(
    undefined
  );

  if (info && info !== prevInfo) {
    setPrevInfo(info);
    setProducts(info.requested_products ?? []);
  }

  const bundleOptions = (bundlesData?.data ?? []).map((b) => ({
    value: b.id,
    label: b.name,
  }));

  const form = useForm<InfoFormValues>({
    defaultValues: { total_budget: "", purchase_volume: "", need_description: "" },
  });
  const { register, handleSubmit } = form;

  useEffect(() => {
    if (!info) return;
    form.reset({
      total_budget: info.total_budget != null ? String(info.total_budget) : "",
      purchase_volume:
        info.purchase_volume != null ? String(info.purchase_volume) : "",
      need_description: info.need_description ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info]);

  const addProduct = () =>
    setProducts((prev) => [...prev, { bundle_id: 0, quantity: 1 }]);

  const removeProduct = (index: number) =>
    setProducts((prev) => prev.filter((_, i) => i !== index));

  const updateProduct = (index: number, patch: Partial<RequestedProduct>) =>
    setProducts((prev) =>
      prev.map((p, i) => (i === index ? { ...p, ...patch } : p))
    );

  const onSubmit = handleSubmit((values) => {
    completeLead.mutate(
      {
        total_budget: values.total_budget ? Number(values.total_budget) : null,
        purchase_volume: values.purchase_volume
          ? Number(values.purchase_volume)
          : null,
        need_description: values.need_description.trim() || null,
        requested_products: products.filter((p) => p.bundle_id > 0),
      },
      {
        onSuccess: () => {
          toast.success("اطلاعات ثبت شد و برای پیش‌فاکتور ارسال شد");
          router.push("/dashboard/sales/meetings");
        },
        onError: () => toast.error("خطا در ثبت اطلاعات"),
      }
    );
  });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="تکمیل اطلاعات نهایی مشتری"
        description={lead?.organization_name ?? "اطلاعات نهایی برای پیش‌فاکتور"}
      />

      <Tabs items={TABS} value={tab} onChange={setTab} />

      {tab === "info" ? (
        <form onSubmit={onSubmit} className="space-y-6">
          {lead && <LeadInfoSection lead={lead} />}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-6">
          <SectionCard title="اطلاعات تکمیلی">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="بودجه کل">
                <Input
                  type="number"
                  dir="ltr"
                  {...register("total_budget")}
                />
              </FormField>
              <FormField label="حجم خرید">
                <Input
                  type="number"
                  dir="ltr"
                  {...register("purchase_volume")}
                />
              </FormField>
            </div>
            <div className="mt-4">
              <FormField label="شرح نیاز مشتری">
                <Textarea rows={4} {...register("need_description")} />
              </FormField>
            </div>
          </SectionCard>

          <SectionCard title="محصولات درخواستی مشتری">
            <div className="space-y-3">
              {products.map((product, index) => (
                <div
                  key={index}
                  className="flex items-end gap-3 rounded-lg border border-gray-100 p-3"
                >
                  <div className="flex-1">
                    <Select
                      instanceId={`req-product-${index}`}
                      placeholder="انتخاب محصول..."
                      options={bundleOptions}
                      value={
                        bundleOptions.find((o) => o.value === product.bundle_id) ??
                        null
                      }
                      onChange={(opt) =>
                        updateProduct(index, { bundle_id: opt?.value ?? 0 })
                      }
                    />
                  </div>
                  <div className="w-28">
                    <Input
                      type="number"
                      dir="ltr"
                      value={product.quantity}
                      onChange={(e) =>
                        updateProduct(index, {
                          quantity: Number(e.target.value) || 1,
                        })
                      }
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeProduct(index)}
                    className="pb-2 text-red-500 hover:text-red-700"
                    aria-label="حذف محصول"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <Button
                type="button"
                variant="ghost"
                className="border border-gray-300"
                onClick={addProduct}
              >
                <Plus className="h-4 w-4" />
                محصول جدید
              </Button>
            </div>
          </SectionCard>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              disabled={completeLead.isPending}
            >
              {completeLead.isPending
                ? "در حال ثبت..."
                : "ثبت برای دریافت پیش‌فاکتور"}
            </Button>
          </div>
            </div>
            <LeadNotesFeed leadId={leadId} />
          </div>
        </form>
      ) : (
        <SectionCard title="تاریخچه یادداشت‌ها">
          <LeadNotesTimeline leadId={leadId} />
        </SectionCard>
      )}
    </div>
  );
}
