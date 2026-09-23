import { Badge } from "@/components/ui/badge";
import { ApprovalRequest, ApprovalRequestStatus } from "../types/supplier.types";

export const APPROVAL_REQUEST_STATUS_LABELS: Record<ApprovalRequestStatus, string> = {
  pending: "در انتظار",
  approved: "تأیید شده",
  rejected: "رد شده",
};

const APPROVAL_REQUEST_STATUS_TONES: Record<ApprovalRequestStatus, "amber" | "green" | "red"> = {
  pending: "amber",
  approved: "green",
  rejected: "red",
};

export function ApprovalRequestStatusBadge({ status }: { status: ApprovalRequestStatus }) {
  return (
    <Badge tone={APPROVAL_REQUEST_STATUS_TONES[status]}>
      {APPROVAL_REQUEST_STATUS_LABELS[status]}
    </Badge>
  );
}

interface ApprovalPanelProps {
  approvalRequest: ApprovalRequest;
}

export function ApprovalPanel({ approvalRequest }: ApprovalPanelProps) {
  const steps = approvalRequest.steps ?? [];
  const rejectedSteps = steps.filter(
    (s) =>
      s.status === "rejected" &&
      (s.rejection_reason_title || s.rejection_notes)
  );
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-gray-900">درخواست تأیید</h2>
          <p className="text-xs text-gray-500" dir="ltr">
            {approvalRequest.request_code}
          </p>
        </div>
        <ApprovalRequestStatusBadge status={approvalRequest.status} />
      </div>

      <dl className="mb-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2">
          <dt className="text-gray-500">دپارتمان</dt>
          <dd className="font-medium text-gray-900">
            {approvalRequest.department?.name ?? approvalRequest.department_id ?? "—"}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2">
          <dt className="text-gray-500">نوع درخواست</dt>
          <dd className="font-medium text-gray-900">
            {approvalRequest.request_type === "registration" ? "ثبت‌نام" : approvalRequest.request_type}
          </dd>
        </div>
      </dl>

      {steps.length > 0 && (
        <ol className="space-y-2">
          {steps.map((step) => (
            <li
              key={step.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 px-3 py-2.5"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-main-50 text-xs font-semibold text-main-700">
                  {step.step_order}
                </span>
                <span className="text-sm font-medium text-gray-900">{step.step_title}</span>
              </div>
              <ApprovalRequestStatusBadge status={step.status} />
            </li>
          ))}
        </ol>
      )}

      {rejectedSteps.length > 0 && (
        <div className="mt-4 space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm">
          <p className="font-semibold text-red-800">دلیل رد درخواست</p>
          {rejectedSteps.map((step) => (
            <div key={step.id} className="space-y-1">
              {step.rejection_reason_title && (
                <p className="font-medium text-red-700">
                  {step.rejection_reason_title}
                </p>
              )}
              {step.rejection_notes && (
                <p className="text-red-600">{step.rejection_notes}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}