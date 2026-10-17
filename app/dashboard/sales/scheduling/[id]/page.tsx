"use client";

import { useParams } from "next/navigation";
import { MeetingSchedulingPage } from "@/features/sales/components/meeting-scheduling";

export default function MeetingSchedulingRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return <MeetingSchedulingPage leadId={leadId} />;
}
