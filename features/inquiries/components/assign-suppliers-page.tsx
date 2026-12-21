"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Info, Loader2, Plus, Trash2, UserRound } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ProductSpecsCard } from "@/components/ui/product-specs-card";
import { useInquiry, useInquiryMutations } from "../hooks/use-inquiries";
import { SupplierBankEntry } from "../types";
import { StepBanner } from "./step-banner";
import { ProductDetailsDrawer } from "./product-details-drawer";
import { SupplierSelectModal } from "./supplier-select-modal";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

interface LocalSupplier {
  id: number;
  name: string;
  rating?: number | null;
  assignedAdmin?: string | null;
}

/**
 * Step 1 — تعیین تامین‌کننده. Maintains a local working list (existing +
 * newly picked from the supplier bank) with add/remove; تایید persists the
 * full id set via the idempotent POST /inquiries/{id}/suppliers.
 */
export function AssignSuppliersPage({ inquiryId }: { inquiryId: number }) {
  const router = useRouter();
  const { data: inquiry, isLoading } = useInquiry(inquiryId);
  const { assignSuppliers } = useInquiryMutations();

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectOpen, setSelectOpen] = useState(false);
  const [localSuppliers, setLocalSuppliers] = useState<LocalSupplier[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate the working list once the inquiry detail arrives.
  if (!hydrated && inquiry) {
    setHydrated(true);
    setLocalSuppliers(
      (inquiry.inquiry_suppliers ?? []).map((s) => ({
        id: s.supplier_id,
        name: s.supplier?.name ?? `تامین‌کننده #${s.supplier_id}`,
        rating: s.rating,
        assignedAdmin: s.assigned_admin?.full_name,
      }))
    );
  }

  const handleSaveSelection = (entries: SupplierBankEntry[]) => {
    const existingIds = localSuppliers.map((s) => s.id);
    const newOnes = entries.filter((e) => !existingIds.includes(e.id));
    if (newOnes.length > 0) {
      setLocalSuppliers((prev) => [
        ...prev,
        ...newOnes.map((e) => ({
          id: e.id,
          name: e.name,
          rating: e.rating,
          assignedAdmin:
            e.assigned_admin?.full_name ?? e.specialist?.full_name,
        })),
      ]);
      toast.success("تامین‌کننده‌های انتخابی اضافه شدند");
    }
    setSelectOpen(false);
  };

  const handleRemove = (id: number) => {
    setLocalSuppliers((prev) => prev.filter((s) => s.id !== id));
  };

  const handleConfirm = () => {
    if (localSuppliers.length === 0) {
      toast.error("حداقل یک تامین‌کننده انتخاب کنید");
      return;
    }
    assignSuppliers.mutate(
      {
        id: inquiryId,
        payload: { supplier_ids: localSuppliers.map((s) => s.id) },
      },
      {
        onSuccess: () => {
          toast.success("تامین‌کننده‌ها تخصیص شدند");
          router.push(`/dashboard/inquiries/${inquiryId}`);
        },
        onError: (e) => toast.error(getErrorMessage(e)),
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

  if (!inquiry) return null;

  const canAct =
    inquiry.checklist?.steps.find((step) => step.key === "assign_suppliers")
      ?.can_act !== false;

  return (
    <div className="w-full space-y-6">
      <StepBanner title="تعیین کردن تامین‌کننده" />

      <PageHeader
        title="انتخاب تامین‌کننده‌ها"
        description="تامین‌کننده‌های کالا را از میان تامین‌کنندگان فعال و تاییدشده انتخاب کنید."
      />

      {!canAct && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          شما مجاز به انجام این مرحله نیستید.
        </div>
      )}

      <ProductSpecsCard
        product={inquiry.product ?? null}
        onDetailsClick={() => setDetailsOpen(true)}
      />

      {localSuppliers.length === 0 && (
        <div className="flex w-full items-center gap-2 rounded-xl bg-main-50 px-4 py-3">
          <Info className="h-4 w-4 shrink-0 text-main-400" />
          <span className="text-sm text-main-900">تامین‌کننده این کالا مشخص نشده است.</span>
        </div>
      )}

      <div className="rounded-xl border border-gray-200">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-sm font-semibold text-gray-900">انتخاب تامین‌کننده‌ها</p>
          {canAct && (
            <Link
              href="/dashboard/suppliers/create"
              className="inline-flex items-center gap-1 rounded-lg bg-main-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-main-700"
            >
              <Plus className="h-3.5 w-3.5" />
              افزودن تامین‌کننده جدید
            </Link>
          )}
        </div>

        <div className="px-4 py-4">
          {localSuppliers.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
                <UserRound className="h-6 w-6 text-gray-400" />
              </span>
              <p className="text-sm text-gray-500">
                تامین‌کننده‌های مناسب برای تامین این کالا را انتخاب کنید
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {localSuppliers.map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900">{row.name}</span>
                  </div>
                  <span className="text-xs text-gray-600">
                    {row.rating != null ? `امتیاز: ${row.rating}` : "امتیاز: —"}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">
                      کارشناس تامین: {row.assignedAdmin ?? "—"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemove(row.id)}
                      disabled={!canAct}
                      className="text-gray-400 transition-colors hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={`حذف ${row.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setSelectOpen(true)}
            disabled={!canAct}
            className="mt-3 w-full rounded-xl border-2 border-dashed border-gray-300 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 flex justify-center gap-2 items-center disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            انتخاب تامین‌کننده
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="primary"
          onClick={handleConfirm}
          disabled={!canAct || assignSuppliers.isPending}
        >
          {assignSuppliers.isPending ? "در حال ثبت..." : "تایید"}
        </Button>
      </div>

      <SupplierSelectModal
        open={selectOpen}
        onClose={() => setSelectOpen(false)}
        selectedIds={localSuppliers.map((s) => s.id)}
        onSave={handleSaveSelection}
      />

      <ProductDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        product={inquiry.product ?? null}
      />
    </div>
  );
}