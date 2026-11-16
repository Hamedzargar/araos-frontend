"use client";

import { useParams } from "next/navigation";
import { SupplyPriceInquiryDetailPage } from "@/features/price-inquiries/components/supply-price-inquiry-detail-page";

export default function SupplyPriceInquiryDetailRoute() {
  const params = useParams<{ id: string }>();
  const requestId = Number(params.id);
  if (Number.isNaN(requestId)) return null;
  return <SupplyPriceInquiryDetailPage requestId={requestId} />;
}
