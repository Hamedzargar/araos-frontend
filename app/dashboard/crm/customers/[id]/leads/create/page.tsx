"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useCustomer } from "@/features/customers/hooks/use-customers";
import { CustomerLeadFormPage } from "@/features/leads/components/customer-lead-form-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function CrmCustomerLeadCreateRoute() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const customerId = Number(params.id);
  const unit = searchParams.get("unit") ?? "";
  const { data: customer, isLoading } = useCustomer(customerId);

  if (Number.isNaN(customerId) || !unit) return null;

  if (isLoading || !customer) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  const contacts = customer.customer_users ?? customer.relations ?? [];
  const contact = contacts.find((c) => c.organizational_unit === unit) ?? null;

  return (
    <PermissionGuard
      permission={["crm.customers.manage", "crm.customers.request-lead"]}
    >
      <CustomerLeadFormPage
        customerId={customerId}
        customerName={customer.trade_name ?? customer.legal_name ?? ""}
        unit={unit}
        contact={contact}
      />
    </PermissionGuard>
  );
}
