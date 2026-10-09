"use client";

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
import { Textarea } from "@/components/ui/textarea";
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

function OperationBundleForm({ bundle }: { bundle: OperationBundle }) {
  const { updateOperationBundle } = useOperationBundleMutations();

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
        onSuccess: () => toast.success("اطلاعات عملیات باندل ذخیره شد"),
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
      />

      <form onSubmit={onSubmit} className="space-y-6">
        {/* Supply / warehouse times (read-only) */}
        <div className="flex flex-col gap-4 sm:flex-row">
          <ReadOnlyBox
            title="زمان آماده‌سازی سمت تامین"
            description="از پرونده تامین خوانده می‌شود."
            value={`${bundle.lead_time ?? 0} روز`}
          />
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
            <Input
              inputMode="numeric"
              placeholder="۲۵"
              className="text-left"
              value={watch("assemble_time")}
              onChange={(e) =>
                setValue("assemble_time", e.target.value, { shouldDirty: true })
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
            <Input
              inputMode="numeric"
              placeholder="۷"
              className="text-left"
              value={watch("extra_fees")}
              onChange={(e) =>
                setValue("extra_fees", e.target.value, { shouldDirty: true })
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
            value={watch("operation_description")}
            onChange={(e) =>
              setValue("operation_description", e.target.value, {
                shouldDirty: true,
              })
            }
          />
        </section>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            disabled={updateOperationBundle.isPending}
          >
            {updateOperationBundle.isPending ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </div>
      </form>
    </div>
  );
}

/** Operation bundle detail/edit page. */
export function OperationBundlePage({ bundleId }: { bundleId: number }) {
  const { data: bundle, isLoading } = useOperationBundle(bundleId);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!bundle) return null;

  return <OperationBundleForm bundle={bundle} />;
}
