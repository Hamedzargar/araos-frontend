"use client";

import { useParams } from "next/navigation";
import { PricingPage } from "@/features/inquiries/components/pricing-page";

export default function PricingPageRoute() {
  const params = useParams<{ id: string }>();
  const inquiryId = Number(params.id);
  if (Number.isNaN(inquiryId)) return null;
  return <PricingPage inquiryId={inquiryId} />;
}