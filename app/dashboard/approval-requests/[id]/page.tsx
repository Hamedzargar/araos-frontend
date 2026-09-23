"use client";

import { useParams } from "next/navigation";
import { ApprovalRequestDetailPage } from "@/features/approval-requests/components/approval-request-detail-page";

export default function ApprovalRequestDetailRoute() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  if (Number.isNaN(id)) return null;
  return <ApprovalRequestDetailPage id={id} />;
}