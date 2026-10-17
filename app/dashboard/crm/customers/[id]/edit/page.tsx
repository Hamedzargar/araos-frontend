"use client";

import { useParams } from "next/navigation";
import { CustomerFormPage } from "@/features/customers/components/customer-form-page";

export default function EditCustomerPage() {
  const params = useParams<{ id: string }>();
  const customerId = Number(params.id);
  if (Number.isNaN(customerId)) return null;
  return <CustomerFormPage customerId={customerId} />;
}
