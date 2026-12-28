"use client";

import { useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import {
  canManageCustomers,
  canUpdateCustomer,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useCustomer, useCustomerMutations } from "../hooks/use-customers";
import { CustomerActiveLeadsTab } from "./customer-active-leads-tab";
import { CustomerAddLeadButton } from "./customer-add-lead-button";
import { CustomerAssignmentsTab } from "./customer-assignments-tab";
import { CustomerCrmSpecialistsTab } from "./customer-crm-specialists-tab";
import { CustomerNotesHistoryTab } from "./customer-notes-history-tab";
import { CustomerOrganizationTab } from "./customer-organization-tab";
import { CustomerProfileSummary } from "./customer-profile-summary";
import { CustomerPurchaseHistoryTab } from "./customer-purchase-history-tab";
import { CustomerScoreHistoryTab } from "./customer-score-history-tab";
import { CustomerWalletTab } from "./customer-wallet-tab";
import { CustomerProfileEditModal } from "./modals/customer-profile-edit-modal";

type CustomerProfileTab =
  | "purchases"
  | "leads"
  | "organization"
  | "crm"
  | "assignments"
  | "scores"
  | "notes"
  | "wallet";

const TABS: readonly TabItem<CustomerProfileTab>[] = [
  { key: "purchases", label: "تاریخچه خرید" },
  { key: "leads", label: "لیدهای فعال" },
  { key: "organization", label: "اطلاعات سازمان" },
  { key: "crm", label: "کارشناسان CRM" },
  { key: "assignments", label: "تاریخچه تخصیص" },
  { key: "scores", label: "تاریخچه امتیازها" },
  { key: "notes", label: "تاریخچه یادداشت‌ها" },
  { key: "wallet", label: "کیف پول" },
];

export function CustomerDetail({ customerId }: { customerId: number }) {
  const { data: customer, isLoading } = useCustomer(customerId);
  const { activateCustomer, deactivateCustomer } = useCustomerMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageCustomers(permissions);
  const canEdit = canUpdateCustomer(permissions);
  const [tab, setTab] = useState<CustomerProfileTab>("purchases");
  const [profileEditOpen, setProfileEditOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!customer) return null;

  return (
    <div className="-m-6 min-h-full bg-gray-50 p-6">
      <div className="w-full space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <PageHeader
          title="پروفایل مشتری"
          description="اطلاعات خرید، ارتباط، رضایت و اقدام بعدی روی یک پرونده."
          className="border-b border-gray-200 pb-5"
        >
          {canManage && (
            <>
              {customer.is_active ? (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    deactivateCustomer.mutate(customerId, {
                      onSuccess: () => toast.success("مشتری غیرفعال شد"),
                      onError: () => toast.error("خطا در غیرفعال‌سازی"),
                    })
                  }
                  disabled={deactivateCustomer.isPending}
                >
                  غیرفعال‌سازی
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    activateCustomer.mutate(customerId, {
                      onSuccess: () => toast.success("مشتری فعال شد"),
                      onError: () => toast.error("خطا در فعال‌سازی"),
                    })
                  }
                  disabled={activateCustomer.isPending}
                >
                  فعال‌سازی
                </Button>
              )}
            </>
          )}
          {canEdit && (
            <Button
              variant="outline"
              size="sm"
              className="border-gray-300 px-6 py-2 text-xs font-bold"
              onClick={() => setProfileEditOpen(true)}
            >
              <Pencil className="h-4 w-4" />
              ویرایش پروفایل
            </Button>
          )}
          <CustomerAddLeadButton customerId={customerId} />
        </PageHeader>

        <CustomerProfileSummary customer={customer} />

        <Tabs
          items={TABS}
          value={tab}
          onChange={setTab}
          variant="content"
          tone="dark"
          className="gap-6 px-2"
        />

        {tab === "purchases" && (
          <CustomerPurchaseHistoryTab customerId={customerId} />
        )}
        {tab === "leads" && <CustomerActiveLeadsTab customerId={customerId} />}
        {tab === "organization" && (
          <CustomerOrganizationTab customer={customer} />
        )}
        {tab === "crm" && <CustomerCrmSpecialistsTab customer={customer} />}
        {tab === "assignments" && (
          <CustomerAssignmentsTab customerId={customerId} />
        )}
        {tab === "scores" && (
          <CustomerScoreHistoryTab customerId={customerId} />
        )}
        {tab === "notes" && <CustomerNotesHistoryTab customerId={customerId} />}
        {tab === "wallet" && <CustomerWalletTab customerId={customerId} />}
      </div>

      <CustomerProfileEditModal
        open={profileEditOpen}
        onClose={() => setProfileEditOpen(false)}
        customer={customer}
      />
    </div>
  );
}
