"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  canManageCustomers,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useCustomerMutations } from "../../hooks/use-customers";
import { customerToFormValues } from "../../lib/customer-form-values";
import {
  customerBasicSchema,
  type CustomerBasicValues,
} from "../../schemas/customer.schema";
import type { Customer } from "../../types";
import { CustomerBasicFields } from "../steps/customer-basic-step";

interface CustomerProfileEditModalProps {
  open: boolean;
  onClose: () => void;
  customer: Customer;
}

export function CustomerProfileEditModal({
  open,
  onClose,
  customer,
}: CustomerProfileEditModalProps) {
  const { update } = useCustomerMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageCustomers(permissions);
  const form = useForm<CustomerBasicValues>({
    resolver: zodResolver(customerBasicSchema),
  });
  const { handleSubmit, reset } = form;

  useEffect(() => {
    if (!open) return;
    const values = customerToFormValues(customer);
    reset({
      legal_name: values.legal_name,
      trade_name: values.trade_name,
      industry: values.industry,
      other_industry: values.other_industry,
      organization_size: values.organization_size,
      organization_type: values.organization_type,
      website: values.website,
      email: values.email,
      national_id: values.national_id,
      sepidar_code: values.sepidar_code,
      economic_code: values.economic_code,
      number_of_employees: values.number_of_employees,
      is_active: values.is_active,
    });
  }, [open, customer, reset]);

  const onSubmit = handleSubmit((values) => {
    const base = customerToFormValues(customer);
    update.mutate(
      { id: customer.id, payload: { ...base, ...values } },
      {
        onSuccess: () => {
          toast.success("پروفایل ذخیره شد");
          onClose();
        },
        onError: () => toast.error("خطا در ذخیره پروفایل"),
      }
    );
  });

  return (
    <Modal open={open} onClose={onClose} title="ویرایش پروفایل" size="lg">
      <form onSubmit={onSubmit} className="space-y-4">
        <CustomerBasicFields
          formMethods={form}
          canToggleActive={canManage}
        />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            className="border border-gray-300"
            onClick={onClose}
          >
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={update.isPending}>
            {update.isPending ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
