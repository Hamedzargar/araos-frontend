"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useUnitsWithNegotiator } from "@/features/leads/hooks/use-leads";
import {
  canManageSecondLeads,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { ORGANIZATIONAL_UNITS, enumLabel } from "@/lib/enums";

/** CRM customer-row action: add a second lead for a unit that has a negotiator. */
export function CustomerAddLeadButton({ customerId }: { customerId: number }) {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canManage = canManageSecondLeads(permissions);
  const { data: units } = useUnitsWithNegotiator(customerId, canManage);

  if (!canManage) return null;
  if (!units || units.length === 0) return null;

  return (
    <DropdownMenu
      align="end"
      className="w-64"
      trigger={
        <Button variant="primary" size="sm">
          افزودن لید
        </Button>
      }
    >
      <p className="px-3 py-1.5 text-[11px] text-gray-500">
        واحد سازمانی دارای مذاکره‌کننده را انتخاب کنید.
      </p>
      {units.map((u) => (
        <DropdownMenuItem
          key={u.organization_unit}
          onClick={() =>
            router.push(
              `/dashboard/crm/customers/${customerId}/leads/create?unit=${u.organization_unit}`
            )
          }
        >
          <span className="flex flex-col">
            <span>{enumLabel(ORGANIZATIONAL_UNITS, u.organization_unit)}</span>
            {u.admin.full_name && (
              <span className="text-[10px] text-gray-400">
                {u.admin.full_name}
              </span>
            )}
          </span>
        </DropdownMenuItem>
      ))}
    </DropdownMenu>
  );
}
