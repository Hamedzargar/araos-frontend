"use client";

import { useParams } from "next/navigation";
import { InquiryDetail } from "@/features/inquiries/components/inquiry-detail";

export default function InquiryDetailPage() {
  const params = useParams<{ id: string }>();
  const inquiryId = Number(params.id);
  if (Number.isNaN(inquiryId)) return null;
  return <InquiryDetail inquiryId={inquiryId} />;
}