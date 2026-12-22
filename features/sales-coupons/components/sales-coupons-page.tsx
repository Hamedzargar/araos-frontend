// features/sales-coupons/components/sales-coupons-page.tsx
"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { useCouponBudgetSummary } from "@/features/finance-coupon-budgets/hooks/use-coupon-budgets";
import { formatRial } from "@/features/finance-coupon-budgets/types";
import {
  canManageSalesCoupons,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { getApiErrorMessage } from "@/lib/utils";
import {
  useSalesCouponMutations,
  useSalesCoupons,
} from "../hooks/use-sales-coupons";
import type {
  CreateSalesCouponPayload,
  SalesCoupon,
  SalesCouponStatus,
} from "../types";
import { CouponDetailsModal } from "./coupon-details-modal";
import { CreateCouponModal } from "./create-coupon-modal";
import { ReturnCouponModal } from "./return-coupon-modal";
import { SalesCouponTable } from "./sales-coupon-table";

const BREADCRUMBS = [
  { label: "داشبورد", href: "/dashboard" },
  { label: "واحد عملیات" },
  { label: "واحد فروش" },
  { label: "تخفیف‌ها" },
];

export function SalesCouponsPage() {
  const { data: permissions } = usePermissions();
  const canManage = canManageSalesCoupons(permissions);
  const [status, setStatus] = useState<SalesCouponStatus | undefined>();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [returnTarget, setReturnTarget] = useState<SalesCoupon | null>(null);
  const [detailsTarget, setDetailsTarget] = useState<SalesCoupon | null>(null);

  const { data, isLoading } = useSalesCoupons({
    status,
    search: search || undefined,
    page,
    per_page: 10,
  });
  const { data: summary } = useCouponBudgetSummary();
  const { create, returnCoupon } = useSalesCouponMutations();

  const handleCreate = (payload: CreateSalesCouponPayload) => {
    create.mutate(payload, {
      onSuccess: () => {
        toast.success("کد تخفیف ساخته شد.");
        setCreateOpen(false);
      },
      onError: (error) =>
        toast.error(getApiErrorMessage(error, "ساخت کد تخفیف ناموفق بود.")),
    });
  };

  const handleReturn = () => {
    if (!returnTarget) return;
    returnCoupon.mutate(returnTarget.id, {
      onSuccess: () => {
        toast.success("کد تخفیف بازگردانده شد.");
        setReturnTarget(null);
      },
      onError: (error) =>
        toast.error(
          getApiErrorMessage(error, "بازگشت کد تخفیف ناموفق بود.")
        ),
    });
  };

  const handleStatusChange = (nextStatus: SalesCouponStatus | undefined) => {
    setStatus(nextStatus);
    setPage(1);
  };

  const handleSearchChange = (nextSearch: string) => {
    setSearch(nextSearch);
    setPage(1);
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Breadcrumbs items={BREADCRUMBS} />

        <div className="mt-4 flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-center">
          <div className="w-full text-right sm:w-auto">
            <h1 className="mb-1 text-xl font-bold text-gray-900">
              تخفیف‌های فروش
            </h1>
            <p className="text-xs text-gray-500">
              ایجاد، رهگیری، حذف و بازگشت خودکار کدهای تخفیف
            </p>
          </div>
          {canManage && (
            <Button
              variant="default"
              className="shrink-0 bg-black px-6 py-2.5 text-sm hover:bg-gray-800"
              onClick={() => setCreateOpen(true)}
            >
              + ساخت کد تخفیف
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoTile
          label="بودجه کل"
          value={formatRial(summary?.allocated_budget)}
          className="rounded-xl border border-gray-100 bg-[#f8f9fa] p-4"
        />
        <InfoTile
          label="بودجه مصرف شده"
          value={formatRial(summary?.consumed_amount)}
          className="rounded-xl border border-gray-100 bg-[#f8f9fa] p-4"
        />
        <InfoTile
          label="مبلغ رزرو در کدهای مصرف نشده"
          value={formatRial(summary?.reserved_amount)}
          className="rounded-xl border border-gray-100 bg-[#f8f9fa] p-4"
        />
        <InfoTile
          label="بودجه قابل استفاده"
          value={formatRial(summary?.available_budget)}
          className="rounded-xl border border-gray-100 bg-[#f8f9fa] p-4"
        />
      </div>

      <SalesCouponTable
        data={data}
        isLoading={isLoading}
        status={status}
        onStatusChange={handleStatusChange}
        search={search}
        onSearchChange={handleSearchChange}
        page={page}
        onPageChange={setPage}
        onReturn={setReturnTarget}
        onDetails={setDetailsTarget}
        canManage={canManage}
      />

      <CreateCouponModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
        isPending={create.isPending}
      />

      <ReturnCouponModal
        coupon={returnTarget}
        onClose={() => setReturnTarget(null)}
        onConfirm={handleReturn}
        isPending={returnCoupon.isPending}
      />

      <CouponDetailsModal
        coupon={detailsTarget}
        onClose={() => setDetailsTarget(null)}
      />
    </div>
  );
}
