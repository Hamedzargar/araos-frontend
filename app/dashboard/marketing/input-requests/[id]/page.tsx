"use client";

import { useParams } from "next/navigation";
import { InputRequestQualificationPage } from "@/features/input-requests/components/input-request-qualification-page";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";

export default function InputRequestQualificationRoute() {
  const params = useParams<{ id: string }>();
  const leadId = Number(params.id);
  if (Number.isNaN(leadId)) return null;
  return (
    <PermissionGuard
      permission={[
        "marketing.input-requests.view",
        "marketing.input-requests.manage",
      ]}
    >
      <InputRequestQualificationPage leadId={leadId} />
    </PermissionGuard>
  );
}
