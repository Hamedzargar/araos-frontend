"use client";

import { useParams } from "next/navigation";
import { SalePriceInquiryDetailPage } from "@/features/price-inquiries/components/sale-price-inquiry-detail-page";

export default function SalePriceInquiryDetailRoute() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);
  if (Number.isNaN(productId)) return null;
  return <SalePriceInquiryDetailPage productId={productId} />;
}
