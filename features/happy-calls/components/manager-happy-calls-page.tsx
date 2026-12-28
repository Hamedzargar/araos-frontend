"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";
import { StatCard } from "@/components/ui/stat-card";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { useAdminPicker } from "@/features/users/hooks/use-users";
import { adminPickerLabel } from "@/features/users/lib/admin-label";
import { useAssignHappyCall, useManagerHappyCalls } from "../hooks/use-happy-calls";
import type { HappyCall } from "../types";
import { ManagerHappyCallsTable } from "./manager-happy-calls-table";

export function ManagerHappyCallsPage() {
  // sady: ظاهر صفحه مشابه لیست لیدها (کارت آماری، جست‌وجو، جدول صفحه‌بندی‌شده)
  const {
    page,
    perPage,
    sortBy,
    sortDir,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useManagerHappyCalls({
    page,
    per_page: perPage,
    sort_by: sortBy as "id" | "created_at",
    sort_dir: sortDir,
    search: searchQuery,
  });
  const assign = useAssignHappyCall();
  const { data: adminsData, isLoading: adminsLoading } = useAdminPicker({
    crm_role: "specialist",
    per_page: 100,
  });

  const [selectedCall, setSelectedCall] = useState<HappyCall | null>(null);
  const [specialistId, setSpecialistId] = useState<number | null>(null);

  const calls = data?.data ?? [];
  const totalRecords = data?.meta?.total ?? 0;
  const options = (adminsData?.data ?? []).map((admin) => ({
    value: admin.id,
    label: adminPickerLabel(admin),
  }));

  const openAssign = (call: HappyCall) => {
    setSelectedCall(call);
    setSpecialistId(null);
  };

  const submitAssign = () => {
    if (!selectedCall || !specialistId) return;
    assign.mutate(
      { id: selectedCall.id, crmSpecialistId: specialistId },
      {
        onSuccess: () => {
          toast.success("کارشناس CRM تخصیص یافت");
          setSelectedCall(null);
        },
        onError: () => toast.error("خطا در تخصیص کارشناس CRM"),
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="لیست مدیر CRM"
        description="سفارش‌های تحویل‌شدهٔ بدون کارشناس CRM که باید به کارشناس تخصیص یابند"
      />

      {/* sady: کارت آماری مشابه صفحه لیدها */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="کل سفارش‌های نیازمند تخصیص" value={totalRecords} />
      </div>

      <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی مشتری / کد سفارش..."
        />
      </div>

      <ManagerHappyCallsTable
        data={calls}
        totalRecords={totalRecords}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        onAssign={openAssign}
        isLoading={isLoading}
      />

      <Modal
        open={selectedCall !== null}
        onClose={() => setSelectedCall(null)}
        title="تخصیص کارشناس CRM"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            سفارش{" "}
            <span className="font-mono font-bold" dir="ltr">
              {selectedCall?.invoice_id ?? ""}
            </span>{" "}
            برای مشتری {selectedCall?.customer?.legal_name ?? "—"}
          </p>
          <FormField label="کارشناس CRM *">
            <Select
              instanceId="happy-call-crm-specialist"
              placeholder={adminsLoading ? "در حال بارگذاری..." : "انتخاب کارشناس CRM..."}
              options={options}
              value={options.find((option) => option.value === specialistId) ?? null}
              onChange={(option) =>
                setSpecialistId(option ? Number(option.value) : null)
              }
              isDisabled={adminsLoading}
              noOptionsMessage="کارشناس CRM یافت نشد"
            />
          </FormField>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button
              variant="ghost"
              className="border border-zinc-900 bg-white text-zinc-900"
              onClick={() => setSelectedCall(null)}
            >
              انصراف
            </Button>
            <Button
              variant="primary"
              disabled={!specialistId || assign.isPending}
              onClick={submitAssign}
            >
              {assign.isPending ? "در حال تخصیص..." : "تخصیص"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
