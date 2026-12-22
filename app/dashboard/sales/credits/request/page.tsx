import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { SaleCreditRequestPage } from "@/features/credits/components/sale-credit-request-page";

export default async function SaleCreditRequestRoute({
  searchParams,
}: {
  searchParams: Promise<{ invoice?: string }>;
}) {
  const { invoice } = await searchParams;
  const invoiceId = invoice ? Number(invoice) : NaN;
  if (Number.isNaN(invoiceId)) return null;
  return (
    <PermissionGuard
      permission={["sales.credits.manage", "sales.pre-invoices.manage"]}
    >
      <SaleCreditRequestPage invoiceId={invoiceId} />
    </PermissionGuard>
  );
}
