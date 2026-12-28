"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useUnitsWithNegotiator } from "@/features/leads/hooks/use-leads";
import {
  canRequestCustomerLead,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { ORGANIZATIONAL_UNITS, enumLabel } from "@/lib/enums";

/** CRM customer-row action: add a second lead for a unit that has a negotiator. */
export function CustomerAddLeadButton({ customerId }: { customerId: number }) {
  const router = useRouter();
  // sady: انتخاب واحد سازمانی در مودال باز می‌شود (به‌جای DropdownMenu)
  const [open, setOpen] = useState(false);
  const { data: permissions } = usePermissions();
  const canRequestLead = canRequestCustomerLead(permissions);
  const { data: units } = useUnitsWithNegotiator(customerId, canRequestLead);

  if (!canRequestLead) return null;
  if (!units || units.length === 0) return null;

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        افزودن لید
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="افزودن لید"
        description="واحد سازمانی را انتخاب کنید."
      >
        <div className="space-y-2">
          {units.map((u) => (
            <button
              key={u.organization_unit}
              type="button"
              onClick={() => {
                setOpen(false);
                router.push(
                  `/dashboard/crm/customers/${customerId}/leads/create?unit=${u.organization_unit}`
                );
              }}
              className="flex w-full items-center justify-between gap-3 rounded-lg border border-gray-200 px-3 py-2.5 text-right transition-colors hover:border-main-300 hover:bg-main-50"
            >
              <span className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">
                  {enumLabel(ORGANIZATIONAL_UNITS, u.organization_unit)}
                </span>
                {u.admin.full_name && (
                  <span className="text-[11px] text-gray-500">
                    {u.admin.full_name}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      </Modal>
    </>
  );
}
