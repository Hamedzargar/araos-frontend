"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { BundleIdentityHeader } from "@/components/layout/bundle-identity-header";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
// sady: نمایش جزییات کامل محصول (همان دیتای /dashboard/bundles/{id}) داخل مودال
import { BundleDetailContent } from "@/features/bundles/components/bundle-detail";
import { useBundle } from "@/features/bundles/hooks/use-bundles";
import {
  can,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { formatPrice, toEnglishDigits } from "@/lib/utils";
import {
  useOperationBundle,
  useOperationBundleMutations,
} from "../hooks/use-operation-bundles";
import {
  operationBundleSchema,
  OperationBundleFormValues,
} from "../schemas/operation-bundle.schema";
import type { OperationBundle } from "../types";
import { OperationBundleStatusBadge } from "./operation-bundle-status-badge";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

function formatRial(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

function SummaryBox({ title, value }: { title: string; value: string }) {
  return (
    <div className="flex-1 rounded-xl border px-4 py-3 border-gray-200 bg-white">
      <p className="text-xs text-gray-500">{title}</p>
      <div className="mt-1 text-sm font-semibold text-gray-900">{value}</div>
    </div>
  );
}

function ReadOnlyBox({
  title,
  description,
  value,
}: {
  title: string;
  description: string;
  value: string;
}) {
  return (
    <div className="flex-1 space-y-2 rounded-xl border border-gray-200 p-4">
      <div>
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
      <Input readOnly value={value} className="bg-gray-50 text-gray-600" />
    </div>
  );
}

function OperationBundleForm({
  bundle,
  readOnly = false,
}: {
  bundle: OperationBundle;
  readOnly?: boolean;
}) {
  const { updateOperationBundle } = useOperationBundleMutations();
  // sady: مودال «جزییات بیشتر» فقط وقتی باز است دیتای bundle را از /admin/bundles/{id} می‌خواند
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { data: bundleDetail, isLoading: isDetailLoading } = useBundle(
    detailsOpen ? bundle.id : 0
  );

  const form = useForm<OperationBundleFormValues>({
    resolver: zodResolver(operationBundleSchema),
    defaultValues: {
      assemble_time:
        bundle.assemble_time != null ? String(bundle.assemble_time) : "",
      extra_fees: bundle.extra_fees != null ? String(bundle.extra_fees) : "",
      operation_description: bundle.operation_description ?? "",
    },
  });
  const { watch, setValue, handleSubmit, formState } = form;

  const onSubmit = handleSubmit((values) => {
    if (readOnly) return;
    updateOperationBundle.mutate(
      {
        id: bundle.id,
        payload: {
          assemble_time: Number(values.assemble_time),
          extra_fees: Number(values.extra_fees),
          operation_description: values.operation_description.trim() || null,
        },
      },
      {
        onSuccess: () => toast.success("اطلاعات عملیات محصول ذخیره شد"),
        onError: (e) => toast.error(getErrorMessage(e)),
      }
    );
  });

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="جزییات محصول"
        description="مشاهده جزییات مرتبط با محصول و عملیات"
      >
        {readOnly && (
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
            فقط خواندنی
          </span>
        )}
        <Link
          href="/dashboard/operations/bundles"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          <ArrowRight className="h-4 w-4" />
          بازگشت
        </Link>
      </PageHeader>

      <BundleIdentityHeader
        name={bundle.name}
        description={
          bundle.operation_description ??
          bundle.site_description ??
          bundle.sale_description
        }
        image={bundle.featured_image}
        badge={<OperationBundleStatusBadge status={bundle.status} />}
        // sady: دکمه «جزییات بیشتر» کنار نام محصول
        action={
          <Button
            type="button"
            variant="ghost"
            className="border border-zinc-900 bg-white text-zinc-900"
            onClick={() => setDetailsOpen(true)}
          >
            جزییات بیشتر
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <SummaryBox
          title="قیمت تامین (سیستمی)"
          value={formatRial(bundle.supply_price.rial)}
        />
        {bundle.extra_fees_amount != null && (
          <SummaryBox
            title="هزینه خدمات"
            value={formatRial(bundle.extra_fees_amount)}
          />
        )}
        <SummaryBox
          title="قیمت فروش"
          value={formatRial(bundle.sale_price.rial)}
        />
        <SummaryBox
          title="قیمت محصول"
          value={formatRial(bundle.bundle_price.rial)}
        />
        <SummaryBox
          title="حاشیه سود"
          value={
            bundle.profit_margin != null ? `${bundle.profit_margin}%` : "—"
          }
        />
        <SummaryBox
          title="زمان آماده‌سازی"
          value={bundle.lead_time != null ? `${bundle.lead_time} روز` : "—"}
        />
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        {/* Warehouse time (read-only) */}
        <div className="flex flex-col gap-4 sm:flex-row">
          <ReadOnlyBox
            title="زمان انبار"
            description="مقدار ثابت سیستم"
            value={`${bundle.process_time ?? 0} روز`}
          />
        </div>

        {/* Assemble time */}
        <section className="space-y-2">
          <h2 className="text-right text-sm font-semibold text-gray-900">
            وارد کردن زمان اسمبل (بر پایه دقیقه محاسبه می‌شود.)
          </h2>
          <FormField
            label="زمان اسمبل"
            error={formState.errors.assemble_time?.message}
          >
            {/* sady: تبدیل ارقام فارسی/عربی به انگلیسی برای کیبورد فارسی */}
            <Input
              inputMode="numeric"
              placeholder="۲۵"
              className="text-left"
              disabled={readOnly}
              value={watch("assemble_time")}
              onChange={(e) =>
                setValue(
                  "assemble_time",
                  toEnglishDigits(e.target.value).replace(/[^\d]/g, ""),
                  { shouldDirty: true }
                )
              }
              rightIcon={<span className="text-xs">دقیقه</span>}
            />
          </FormField>
        </section>

        {/* Service fees */}
        <section className="space-y-2">
          <h2 className="text-right text-sm font-semibold text-gray-900">
            وارد کردن هزینه خدمات عملیات
          </h2>
          <FormField
            label="هزینه خدمات"
            error={formState.errors.extra_fees?.message}
          >
            {/* sady: تبدیل ارقام فارسی/عربی به انگلیسی و پذیرش عدد اعشار */}
            <Input
              inputMode="numeric"
              placeholder="۷"
              className="text-left"
              disabled={readOnly}
              value={watch("extra_fees")}
              onChange={(e) =>
                setValue(
                  "extra_fees",
                  toEnglishDigits(e.target.value).replace(/[^\d.]/g, ""),
                  { shouldDirty: true }
                )
              }
              rightIcon={<span className="text-xs">درصد</span>}
            />
          </FormField>
        </section>

        {/* Description */}
        <section className="space-y-2">
          <h2 className="text-right text-sm font-semibold text-gray-900">
            توضیحات تکمیلی
          </h2>
          <Textarea
            rows={5}
            placeholder="توضیحات تکمیلی"
            disabled={readOnly}
            value={watch("operation_description")}
            onChange={(e) =>
              setValue("operation_description", e.target.value, {
                shouldDirty: true,
              })
            }
          />
        </section>

        {!readOnly && (
          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              disabled={updateOperationBundle.isPending}
            >
              {updateOperationBundle.isPending ? "در حال ذخیره..." : "ذخیره"}
            </Button>
          </div>
        )}
      </form>

      {/* sady: مودال جزییات محصول با همان محتوای صفحه /dashboard/bundles/{id} */}
      <Modal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title="جزییات محصول"
        size="full"
      >
        {isDetailLoading || !bundleDetail ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-main-500" />
          </div>
        ) : (
          <BundleDetailContent bundle={bundleDetail} />
        )}
      </Modal>
    </div>
  );
}

/** Operation bundle detail/edit page. */
export function OperationBundlePage({ bundleId }: { bundleId: number }) {
  const { data: bundle, isLoading } = useOperationBundle(bundleId);
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "operation-bundles.manage");

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!bundle) return null;

  return <OperationBundleForm bundle={bundle} readOnly={!canManage} />;
}
