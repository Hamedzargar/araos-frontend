import { SaleCreditRequestPage } from "@/features/credits/components/sale-credit-request-page";

export default async function SaleCreditRequestRoute({
  searchParams,
}: {
  searchParams: Promise<{ invoice?: string }>;
}) {
  const { invoice } = await searchParams;
  const invoiceId = invoice ? Number(invoice) : NaN;
  if (Number.isNaN(invoiceId)) return null;
  return <SaleCreditRequestPage invoiceId={invoiceId} />;
}
