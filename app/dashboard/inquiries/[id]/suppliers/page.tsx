"use client";

import { useParams } from "next/navigation";
import { AssignSuppliersPage } from "@/features/inquiries/components/assign-suppliers-page";

export default function AssignSuppliersPageRoute() {
  const params = useParams<{ id: string }>();
  const inquiryId = Number(params.id);
  if (Number.isNaN(inquiryId)) return null;
  return <AssignSuppliersPage inquiryId={inquiryId} />;
}