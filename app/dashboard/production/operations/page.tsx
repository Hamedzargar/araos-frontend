import { ProductionOperationsPage } from "@/features/production-operations/components/production-operations-page";

export default async function ProductionOperationsRoute({
  searchParams,
}: {
  searchParams: Promise<{ batch?: string; line?: string }>;
}) {
  const { batch, line } = await searchParams;

  return (
    <ProductionOperationsPage
      initialBatchId={batch ? Number(batch) : undefined}
      initialLine={line ? Number(line) : undefined}
    />
  );
}
