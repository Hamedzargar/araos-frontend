"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { INVOICE_STATUSES } from "@/features/pre-invoices/types";

const STATUS_OPTIONS = [
  { value: "all", label: "همه" },
  ...INVOICE_STATUSES.map((option) => ({
    value: option.value,
    label: option.label,
  })),
];

interface PurchaseFilters {
  status?: string;
  from?: string;
  to?: string;
}

interface CustomerPurchaseFilterModalProps {
  onClose: () => void;
  status?: string;
  from?: string;
  to?: string;
  onApply: (filters: PurchaseFilters) => void;
}

export function CustomerPurchaseFilterModal({
  onClose,
  status,
  from,
  to,
  onApply,
}: CustomerPurchaseFilterModalProps) {
  const [nextStatus, setNextStatus] = useState(status ?? "all");
  const [nextFrom, setNextFrom] = useState(from ?? "");
  const [nextTo, setNextTo] = useState(to ?? "");

  const selectedStatus =
    STATUS_OPTIONS.find((option) => option.value === nextStatus) ?? null;

  return (
    <Modal open onClose={onClose} title="فیلتر تاریخچه خرید">
      <div className="space-y-4">
        <FormField label="وضعیت">
          <Select
            instanceId="customer-purchase-status"
            options={STATUS_OPTIONS}
            value={selectedStatus}
            onChange={(option) => setNextStatus(option?.value ?? "all")}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="از تاریخ">
            <DateField
              value={nextFrom}
              onChange={setNextFrom}
              placeholder="از تاریخ"
            />
          </FormField>
          <FormField label="تا تاریخ">
            <DateField
              value={nextTo}
              onChange={setNextTo}
              placeholder="تا تاریخ"
            />
          </FormField>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            className="border border-gray-300"
            onClick={() => {
              setNextStatus("all");
              setNextFrom("");
              setNextTo("");
            }}
          >
            پاک کردن
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              onApply({
                status: nextStatus === "all" ? undefined : nextStatus,
                from: nextFrom || undefined,
                to: nextTo || undefined,
              });
              onClose();
            }}
          >
            اعمال فیلتر
          </Button>
        </div>
      </div>
    </Modal>
  );
}
