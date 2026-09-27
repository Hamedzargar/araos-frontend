"use client";

import { useParams } from "next/navigation";
import { ReviewPricingPage } from "@/features/inquiries/components/review-pricing-page";

export default function ReviewPricingPageRoute() {
  const params = useParams<{ id: string }>();
  const inquiryId = Number(params.id);
  if (Number.isNaN(inquiryId)) return null;
  return <ReviewPricingPage inquiryId={inquiryId} />;
}