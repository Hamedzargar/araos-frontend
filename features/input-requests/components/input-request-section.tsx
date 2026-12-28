"use client";

import { useRouter } from "next/navigation";
import { useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { useInputRequests } from "../hooks/use-input-requests";
import type { InputRequest } from "../types";
import { InputRequestTable } from "./input-request-table";

export function InputRequestSection() {
  const router = useRouter();
  const {
    page,
    perPage,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useInputRequests({ page, per_page: perPage });

  const openReview = (request: InputRequest) =>
    router.push(`/dashboard/marketing/input-requests/${request.id}`);

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="ارزیابی لید و مشتری"
        description="بررسی و ارزیابی لیدها و مشتریان ثبت‌شده و تصمیم‌گیری دربارهٔ آن‌ها"
      />

      <InputRequestTable
        data={data?.data ?? []}
        totalRecords={data?.meta?.total ?? 0}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        onReview={openReview}
        isLoading={isLoading}
      />
    </div>
  );
}
