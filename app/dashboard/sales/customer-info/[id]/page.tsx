"use client";

import { useParams } from "next/navigation";
import { FinalCustomerInfoPage } from "@/features/sales/components/final-customer-info";

export default function FinalCustomerInfoRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return <FinalCustomerInfoPage leadId={leadId} />;
}
