// features/finance-coupon-budgets/components/coupon-budget-page.tsx
"use client";

import { useMemo, useRef, useState } from "react";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { toast } from "react-toastify";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { getApiErrorMessage } from "@/lib/utils";
import {
  canManageFinanceCouponBudgets,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useCouponBudgetMutations,
  useCouponBudgetSummary,
  useCouponCustomers,
  useCouponLedger,
  useCouponQuarterly,
  useCouponYearly,
} from "../hooks/use-coupon-budgets";
import {
  formatRial,
  type AssignCouponBudgetPayload,
  type CouponCustomerSummary,
  type CouponQuarter,
} from "../types";
import { AssignBudgetModal } from "./assign-budget-modal";
import { CouponBudgetCustomers } from "./coupon-budget-customers";
import { CouponBudgetLedger } from "./coupon-budget-ledger";
import { CouponBudgetSummary } from "./coupon-budget-summary";
import { CouponDetailsSidebar } from "./coupon-details-sidebar";

const BREADCRUMBS = [
  { label: "داشبورد", href: "/dashboard" },
  { label: "واحد مالی" },
  { label: "فروش و مشتریان" },
  { label: "بودجه تخفیف فروش" },
];

export function CouponBudgetPage() {
  const today = useMemo(
    () => new DateObject({ calendar: persian, locale: persian_fa }),
    []
  );
  const currentYear = today.year;
  const currentQuarter = Math.ceil(today.month.number / 3) as CouponQuarter;

  const [summaryYear, setSummaryYear] = useState<number | undefined>();
  const [summaryQuarter, setSummaryQuarter] = useState<
    CouponQuarter | undefined
  >();
  const [ledgerYear, setLedgerYear] = useState(currentYear);
  const [ledgerQuarter, setLedgerQuarter] =
    useState<CouponQuarter>(currentQuarter);
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [ledgerPage, setLedgerPage] = useState(1);
  const [customerPage, setCustomerPage] = useState(1);
  const [assignOpen, setAssignOpen] = useState(false);
  const [detailsCustomer, setDetailsCustomer] =
    useState<CouponCustomerSummary | null>(null);
  const ledgerRef = useRef<HTMLDivElement>(null);

  const { data: summary } = useCouponBudgetSummary();
  const { data: ledger, isLoading: ledgerLoading } = useCouponLedger({
    year: ledgerYear,
    quarter: ledgerQuarter,
    search: ledgerSearch || undefined,
    page: ledgerPage,
    per_page: 10,
  });
  const { data: yearly = [], isLoading: yearlyLoading } = useCouponYearly({
    year: summaryYear,
  });
  const { data: quarterly, isLoading: quarterlyLoading } = useCouponQuarterly({
    year: summaryYear ?? currentYear,
  });
  const { data: customers, isLoading: customersLoading } = useCouponCustomers({
    year: summaryYear,
    quarter: summaryQuarter,
    page: customerPage,
    per_page: 10,
  });
  const { assign } = useCouponBudgetMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageFinanceCouponBudgets(permissions);

  const handleAssign = (payload: AssignCouponBudgetPayload) => {
    assign.mutate(payload, {
      onSuccess: () => {
        toast.success("بودجه تخفیف ثبت شد.");
        setAssignOpen(false);
      },
      onError: (error) =>
        toast.error(
          getApiErrorMessage(error, "ثبت بودجه تخفیف ناموفق بود.")
        ),
    });
  };

  const handleLedgerYearChange = (year: number) => {
    setLedgerYear(year);
    setLedgerPage(1);
  };

  const handleLedgerQuarterChange = (quarter: CouponQuarter) => {
    setLedgerQuarter(quarter);
    setLedgerPage(1);
  };

  const handleLedgerSearchChange = (search: string) => {
    setLedgerSearch(search);
    setLedgerPage(1);
  };

  const handleSummaryYearChange = (year: number | undefined) => {
    setSummaryYear(year);
    setCustomerPage(1);
  };

  const handleSummaryQuarterChange = (quarter: CouponQuarter | undefined) => {
    setSummaryQuarter(quarter);
    setCustomerPage(1);
  };

  const handleYearDetails = (year: number) => {
    setSummaryYear(year);
    setCustomerPage(1);
  };

  const handleQuarterDetails = (quarter: CouponQuarter) => {
    setLedgerYear(summaryYear ?? currentYear);
    setLedgerQuarter(quarter);
    setLedgerPage(1);
    ledgerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Breadcrumbs items={BREADCRUMBS} />

        <div className="mt-4 flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-center">
          <div className="text-right">
            <h1 className="mb-1 text-lg font-bold text-gray-900">
              بودجه تخفیف فروش
            </h1>
            <p className="text-xs text-gray-500">
              کل بودجه تخفیف ۴ درصد از مبلغ کل فروش است.
            </p>
          </div>
          {canManage && (
            <Button
              variant="default"
              className="shrink-0 bg-black px-6 py-2.5 text-xs hover:bg-gray-800"
              onClick={() => setAssignOpen(true)}
            >
              تخصیص بودجه
            </Button>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <h2 className="text-sm font-bold text-gray-900">
          وضعیت کلی تخفیف تا امروز
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <InfoTile
          label="کل فروش"
          value={formatRial(summary?.total_sales)}
          className="rounded-lg border border-gray-200 bg-white p-3"
        />
        <InfoTile
          label="کل تخفیف قابل اختصاص"
          value={formatRial(summary?.available_budget)}
          className="rounded-lg border border-gray-200 bg-white p-3"
        />
        <InfoTile
          label="تخفیف رزرو شده"
          value={formatRial(summary?.reserved_amount)}
          className="rounded-lg border border-gray-200 bg-white p-3"
        />
        <InfoTile
          label="تخفیف مصرف شده"
          value={formatRial(summary?.consumed_amount)}
          className="rounded-lg border border-gray-200 bg-white p-3"
        />
        <InfoTile
          label="تخفیف بازگشت داده شده"
          value={formatRial(summary?.returned_amount)}
          className="rounded-lg border border-gray-200 bg-white p-3"
        />
      </div>

      <div ref={ledgerRef}>
        <CouponBudgetLedger
          year={ledgerYear}
          quarter={ledgerQuarter}
          onYearChange={handleLedgerYearChange}
          onQuarterChange={handleLedgerQuarterChange}
          search={ledgerSearch}
          onSearchChange={handleLedgerSearchChange}
          page={ledgerPage}
          onPageChange={setLedgerPage}
          data={ledger}
          isLoading={ledgerLoading}
          currentYear={currentYear}
        />
      </div>

      <CouponBudgetSummary
        year={summaryYear}
        quarter={summaryQuarter}
        onYearChange={handleSummaryYearChange}
        onQuarterChange={handleSummaryQuarterChange}
        yearly={yearly}
        yearlyLoading={yearlyLoading}
        quarterly={quarterly}
        quarterlyLoading={quarterlyLoading}
        onYearDetails={handleYearDetails}
        onQuarterDetails={handleQuarterDetails}
        currentYear={currentYear}
      />

      <CouponBudgetCustomers
        data={customers}
        isLoading={customersLoading}
        page={customerPage}
        onPageChange={setCustomerPage}
        onDetails={setDetailsCustomer}
      />

      {canManage && (
        <AssignBudgetModal
          open={assignOpen}
          onClose={() => setAssignOpen(false)}
          onSubmit={handleAssign}
          isPending={assign.isPending}
          currentYear={currentYear}
        />
      )}

      {detailsCustomer && (
        <CouponDetailsSidebar
          customer={detailsCustomer}
          year={summaryYear}
          quarter={summaryQuarter}
          onClose={() => setDetailsCustomer(null)}
        />
      )}
    </div>
  );
}
