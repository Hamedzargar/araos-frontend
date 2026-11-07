import { BarcodeReportPage } from "@/features/production-reports/components/barcode-report-page";

export default async function BarcodeReportRoute({
  searchParams,
}: {
  searchParams: Promise<{ invoice_id?: string; pre_invoice_code?: string }>;
}) {
  const { invoice_id, pre_invoice_code } = await searchParams;

  return (
    <BarcodeReportPage
      invoiceId={invoice_id ? Number(invoice_id) : undefined}
      preInvoiceCode={pre_invoice_code}
    />
  );
}
