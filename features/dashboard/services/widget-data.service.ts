// features/dashboard/services/widget-data.service.ts
import { leadService } from "@/features/leads/services/lead.service";
import { supplierService } from "@/features/reference-data/services/reference-data.service";
import { supplierWizardService } from "@/features/suppliers/services/supplier.service";
import { inquiryService } from "@/features/inquiries/services/inquiry.service";
import { inputRequestService } from "@/features/input-requests/services/input-request.service";
import { preInvoiceService } from "@/features/pre-invoices/services/pre-invoice.service";
import { salesMeetingService } from "@/features/sales-meetings/services/sales-meeting.service";
import { productionBatchService } from "@/features/production-batches/services/production-batch.service";
import { deliveryService } from "@/features/deliveries/services/delivery.service";
import { happyCallService } from "@/features/happy-calls/services/happy-call.service";
import { operationDecisionService } from "@/features/operation-decisions/services/operation-decision.service";
import { salePricingService } from "@/features/sale-pricing/services/sale-pricing.service";
import { financePreInvoiceService } from "@/features/finance/services/finance-pre-invoice.service";
import { designProjectService } from "@/features/design-projects/services/design-project.service";
import { creditService } from "@/features/credits/services/credit.service";
import { couponBudgetService } from "@/features/finance-coupon-budgets/services/coupon-budget.service";
import { supplyOrderService } from "@/features/supply-orders/services/supply-order.service";
import { productionReportService } from "@/features/production-reports/services/production-report.service";
import type { PaginatedResponse } from "@/features/data-table/types";
import type { Lead, LeadStats, CrmCartableStats, DataEntryRequest } from "@/features/leads/types";
import type { Supplier } from "@/features/reference-data/types";
import type { SupplierStats } from "@/features/suppliers/types/supplier.types";
import type { InquiryStats } from "@/features/inquiries/types";
import type { InputRequest } from "@/features/input-requests/types";
import type { PreInvoiceCard } from "@/features/pre-invoices/types";
import type { SalesMeetingStats } from "@/features/sales-meetings/types";
import type { ProductionBatchStats } from "@/features/production-batches/types";
import type { QualificationStats } from "@/features/deliveries/types";
import type { HappyCall } from "@/features/happy-calls/types";
import type { OperationDecision, OperationDecisionStats } from "@/features/operation-decisions/types";
import type { SalePricingStats } from "@/features/sale-pricing/types";
import type { FinancePaymentRow } from "@/features/finance/types";
import type { DesignProjectListResponse } from "@/features/design-projects/types";
import type { FinanceDuePayment } from "@/features/credits/types";
import type { CouponBudgetSummary } from "@/features/finance-coupon-budgets/types";
import type { SupplyOrder } from "@/features/supply-orders/types";
import type { FinalizedBatch } from "@/features/production-batches/types";

const WIDGET_PER_PAGE = 5;

type MetricsResponse = { meta?: { metrics?: Record<string, unknown> } };

/** Metric widgets read `meta.metrics` from list endpoints, never the rows. */
async function getListMetrics(request: Promise<unknown>): Promise<Record<string, unknown>> {
  const response = (await request) as MetricsResponse | null;
  return response?.meta?.metrics ?? {};
}

export type WidgetData =
  | LeadStats
  | CrmCartableStats
  | SupplierStats
  | InquiryStats
  | SalesMeetingStats
  | ProductionBatchStats
  | QualificationStats
  | OperationDecisionStats
  | SalePricingStats
  | PaginatedResponse<Lead>
  | PaginatedResponse<InputRequest>
  | PaginatedResponse<Supplier>
  | PaginatedResponse<PreInvoiceCard>
  | PaginatedResponse<HappyCall>
  | { data: HappyCall[]; meta?: { total?: number } }
  | PaginatedResponse<FinancePaymentRow>
  | PaginatedResponse<DataEntryRequest>
  | DesignProjectListResponse
  | PaginatedResponse<FinanceDuePayment>
  | PaginatedResponse<SupplyOrder>
  | PaginatedResponse<OperationDecision>
  | PaginatedResponse<FinalizedBatch>
  | CouponBudgetSummary
  | Record<string, unknown>;

/**
 * Fetches the widget's backing endpoint using the existing domain services.
 * Trend widgets are handled separately by `useTrend`; this returns `null` for
 * them and for unknown keys.
 */
export async function getWidgetData(key: string): Promise<WidgetData | null> {
  switch (key) {
    case "leads.stats":
    case "leads.by_stage":
      return leadService.getStats();
    case "leads.table":
      return leadService.getList({ per_page: WIDGET_PER_PAGE });
    case "input_requests.table":
      return inputRequestService.getList({ per_page: WIDGET_PER_PAGE });
    case "crm.cartable.stats":
      return leadService.getCrmCartableStats();
    case "crm.cartable.table":
      return leadService.getCrmMyLeads({ per_page: WIDGET_PER_PAGE });
    case "suppliers.stats":
      return supplierWizardService.getStats();
    case "suppliers.table":
      return supplierService.getList({ per_page: WIDGET_PER_PAGE });
    case "inquiries.stats":
      return inquiryService.getStats();
    case "pre_invoices.table":
      return preInvoiceService.getList({
        type: "pre_invoice",
        per_page: WIDGET_PER_PAGE,
      });
    case "invoices.table":
      return preInvoiceService.getList({
        type: "invoice",
        per_page: WIDGET_PER_PAGE,
      });
    case "sales_meetings.stats":
      return salesMeetingService.getStats();
    case "production_batches.stats":
      return productionBatchService.getStats();
    case "deliveries.qualification_stats":
      return deliveryService.getQualificationStats();
    case "happy_calls.manager.table":
      return happyCallService.getManagerList({ per_page: WIDGET_PER_PAGE });
    case "operation_decisions.stats":
      return operationDecisionService.getStats();
    case "sale_pricing.stats":
      return salePricingService.getStats();
    case "finance.approval_queue.table":
      return financePreInvoiceService.getList({ per_page: WIDGET_PER_PAGE });
    case "data_entry_requests.table":
      return leadService.getDataEntryRequests({ per_page: WIDGET_PER_PAGE });
    case "design_projects.table":
      return designProjectService.getList({ per_page: WIDGET_PER_PAGE });
    case "finance.payments.stats":
      return getListMetrics(
        creditService.getDuePayments({ per_page: WIDGET_PER_PAGE })
      );
    case "finance.payments.table":
      return creditService.getDuePayments({ per_page: WIDGET_PER_PAGE });
    case "finance.credits.stats":
      return getListMetrics(
        creditService.getFinanceCredits({ per_page: WIDGET_PER_PAGE })
      );
    case "supply_orders.stats":
      return getListMetrics(
        supplyOrderService.getList({ per_page: WIDGET_PER_PAGE })
      );
    case "supply_orders.table":
      return supplyOrderService.getList({ per_page: WIDGET_PER_PAGE });
    case "operation_decisions.table":
      return operationDecisionService.getList({ per_page: WIDGET_PER_PAGE });
    case "leads.pool_stats":
      return leadService.poolStats("pool");
    case "finance.coupon_budgets.stats":
      return couponBudgetService.getSummary();
    case "production.finalized_batches.table":
      return productionReportService.getFinalizedBatches({
        per_page: WIDGET_PER_PAGE,
      });
    default:
      return null;
  }
}