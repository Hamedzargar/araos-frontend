"use client";

// features/price-inquiries/components/assign-price-inquiry-suppliers.tsx
import { useState } from "react";
import { Info, Plus, Trash2, UserRound } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import {
  canManageSupplyRole,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { SupplierSelectModal } from "@/features/inquiries/components/supplier-select-modal";
import type { SupplierBankEntry } from "@/features/inquiries/types";
import { getApiFieldErrors, isApiNotFound } from "@/lib/api-error";
import { getApiErrorMessage } from "@/lib/utils";
import { usePriceInquiryMutations } from "../hooks/use-price-inquiries";
import type { PriceInquiryRequest } from "../types";

interface LocalSupplier {
  id: number;
  name: string;
  rating?: number | null;
  assignedAdmin?: string | null;
}

/**
 * Step 1 — تعیین تامین‌کننده for the 24h price-inquiry flow. Mirrors the
 * systematic inquiry suppliers page: a local working list is staged from the
 * existing quotes, suppliers are added/removed locally, and «تایید» persists
 * the diff via attach/detach.
 */
export function AssignPriceInquirySuppliers({
  request,
  requestId,
  onSaved,
}: {
  request: PriceInquiryRequest;
  /** Resolved numeric request id (never the raw row id). */
  requestId: number;
  onSaved?: () => void;
}) {
  const { attachSupplier, detachSupplier } = usePriceInquiryMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageSupplyRole(permissions);
  const isPrintedProduct = request.product?.product_type === "printed";
  const [selectOpen, setSelectOpen] = useState(false);
  const [localSuppliers, setLocalSuppliers] = useState<LocalSupplier[]>(() =>
    (request.quotes ?? []).map((quote) => ({
      id: quote.supplier_id,
      name: quote.supplier?.name ?? `تامین‌کننده #${quote.supplier_id}`,
      assignedAdmin: quote.supplier?.assigned_admin?.full_name,
    }))
  );

  const originalIds = (request.quotes ?? []).map((quote) => quote.supplier_id);

  const handleSaveSelection = (entries: SupplierBankEntry[]) => {
    if (!canManage) return;
    const existingIds = localSuppliers.map((supplier) => supplier.id);
    const newOnes = entries.filter((entry) => !existingIds.includes(entry.id));
    if (newOnes.length > 0) {
      setLocalSuppliers((prev) => [
        ...prev,
        ...newOnes.map((entry) => ({
          id: entry.id,
          name: entry.name,
          rating: entry.rating,
          assignedAdmin:
            entry.assigned_admin?.full_name ?? entry.specialist?.full_name,
        })),
      ]);
      toast.success("تامین‌کننده‌های انتخابی اضافه شدند");
    }
    setSelectOpen(false);
  };

  const handleRemove = (id: number) => {
    if (!canManage) return;
    setLocalSuppliers((prev) => prev.filter((supplier) => supplier.id !== id));
  };

  const handleConfirm = async () => {
    if (!canManage) {
      toast.error("شما مجاز به تغییر تامین‌کنندگان نیستید");
      return;
    }
    if (!Number.isFinite(requestId) || requestId <= 0) {
      toast.error("درخواست استعلام کالا یافت نشد");
      return;
    }

    if (localSuppliers.length === 0) {
      toast.error("حداقل یک تامین‌کننده انتخاب کنید");
      return;
    }

    const selectedIds = localSuppliers.map((supplier) => supplier.id);
    const toAttach = selectedIds.filter((id) => !originalIds.includes(id));
    const toDetach = originalIds.filter((id) => !selectedIds.includes(id));

    try {
      await Promise.all([
        ...toAttach.map((id) =>
          attachSupplier.mutateAsync({
            requestId,
            payload: { supplier_id: id },
          })
        ),
        ...toDetach.map((id) =>
          detachSupplier.mutateAsync({ requestId, supplierId: id })
        ),
      ]);
      toast.success("تامین‌کنندگان ذخیره شدند");
      onSaved?.();
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      toast.error(
        fieldErrors.supplier_id ??
          (isApiNotFound(error)
            ? "درخواست استعلام کالا یافت نشد"
            : getApiErrorMessage(error, "ذخیره تامین‌کنندگان ناموفق بود"))
      );
    }
  };

  const isSaving = attachSupplier.isPending || detachSupplier.isPending;

  return (
    <div className="space-y-4">
      {!canManage && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          شما مجاز به تغییر تامین‌کنندگان این استعلام کالا نیستید.
        </div>
      )}

      {localSuppliers.length === 0 && (
        <div className="flex w-full items-center gap-2 rounded-xl bg-main-50 px-4 py-3">
          <Info className="h-4 w-4 shrink-0 text-main-400" />
          <span className="text-sm text-main-900">
            تامین‌کننده این کالا مشخص نشده است.
          </span>
        </div>
      )}

      <div className="rounded-xl border border-gray-200">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-sm font-semibold text-gray-900">
            انتخاب تامین‌کننده‌ها
          </p>
          {canManage && (
            <LinkButton
              href="/dashboard/suppliers/create"
              variant="primary"
              size="sm"
            >
              <Plus className="h-3.5 w-3.5" />
              افزودن تامین‌کننده جدید
            </LinkButton>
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
                    <span className="text-sm font-medium text-gray-900">
                      {row.name}
                    </span>
                  </div>
                  <span className="text-xs text-gray-600">
                    {row.rating != null ? `امتیاز: ${row.rating}` : "امتیاز: —"}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">
                      کارشناس تامین: {row.assignedAdmin ?? "-"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemove(row.id)}
                      disabled={!canManage}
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
            disabled={!canManage}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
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
          disabled={!canManage || isSaving}
        >
          {isSaving ? "در حال ثبت..." : "تایید"}
        </Button>
      </div>

      <SupplierSelectModal
        open={selectOpen}
        onClose={() => setSelectOpen(false)}
        selectedIds={localSuppliers.map((supplier) => supplier.id)}
        onSave={handleSaveSelection}
        filterEntry={
          isPrintedProduct
            ? (entry) => entry.is_printed_only !== false
            : undefined
        }
      />
    </div>
  );
}
