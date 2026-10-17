"use client";

import { useParams } from "next/navigation";
import { CustomerDetail } from "@/features/customers/components/customer-detail";

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const customerId = Number(params.id);
  if (Number.isNaN(customerId)) return null;
  return <CustomerDetail customerId={customerId} />;
}
