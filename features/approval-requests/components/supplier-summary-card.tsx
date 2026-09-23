import { Supplier } from "@/features/suppliers/types/supplier.types";

const NATURE_LABELS: Record<string, string> = {
  legal: "حقوقی",
  natural: "حقیقی",
};

export function SupplierSummaryCard({ supplier }: { supplier: Supplier | null }) {
  const title = supplier?.company_name || supplier?.name || supplier?.supplier_name || "—";
  const nature = supplier ? NATURE_LABELS[supplier.nature] ?? supplier.nature : "—";
  const activityArea =
    supplier?.work_areas?.[0]?.main_areas?.[0] ??
    supplier?.work_areas?.[0]?.name ??
    "—";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          <p className="text-sm text-gray-500">
            ماهیت تامین‌کننده: {nature}
            <span className="mx-1.5 text-gray-400">●</span>
            حوزه فعالیت: {activityArea}
          </p>
        </div>
        <div className="shrink-0" />
      </div>
    </div>
  );
}