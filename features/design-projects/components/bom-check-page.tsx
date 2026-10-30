"use client";

// features/design-projects/components/bom-check-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Info, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import {
  useApproveDesignPart,
  useDesignProject,
} from "../hooks/use-design-projects";
import { DESIGN_CONTROL_TONE, PART_STATUS_TONE } from "../lib/part-status";
import { DesignProjectInfoCard } from "./design-project-info-card";
import { ProductPreviewDrawer } from "./product-preview-drawer";

export function BomCheckPage({ id }: { id: number }) {
  const router = useRouter();
  const { data: project, isLoading } = useDesignProject(id);
  const approvePart = useApproveDesignPart();
  const [previewProductId, setPreviewProductId] = useState<number | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!project) return null;

  const part = project.parts.find((p) => p.key === "bom_review");
  const rows = (project.items ?? []).filter((item) => item.is_bom);
  const flagged = rows.filter(
    (item) => item.design_control_status !== "unchanged"
  );

  const handleApprove = async () => {
    try {
      await approvePart.mutateAsync({ projectId: id, part: "bom_review" });
      toast.success("بررسی BOM تایید شد");
    } catch {
      toast.error("تایید بررسی BOM ناموفق بود");
    }
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <DesignProjectInfoCard project={project} />

      <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <Badge tone={PART_STATUS_TONE[part?.status ?? "not_started"]}>
          {part?.status_label ?? "در انتظار"}
        </Badge>
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold text-gray-900">
            {part?.label ?? "بررسی اجزای BOM"}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            aria-label="بازگشت"
            onClick={() => router.push(`/dashboard/design/${id}`)}
          >
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <SectionCard
        headerStyle="bar"
        title="اجزای محصول"
        contentClassName="flex flex-col gap-5 p-6"
      >
        {flagged.length > 0 && (
          <Alert tone="warning" icon={<Info className="h-5 w-5" />}>
            <p>یک کالای جایگزین‌شده وجود دارد.</p>
            {flagged.map(
              (item) =>
                item.substitution_reason && (
                  <p key={item.id}>{item.substitution_reason}</p>
                )
            )}
          </Alert>
        )}

        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="p-4 text-center font-bold text-gray-900">#</th>
                <th className="p-4 font-bold text-gray-900">کالای اصلی</th>
                <th className="p-4 font-bold text-gray-900">
                  کالای جایگزین شده
                </th>
                <th className="p-4 text-center font-bold text-gray-900">
                  تعداد
                </th>
                <th className="p-4 text-center font-bold text-gray-900">
                  لینک کالا
                </th>
                <th className="p-4 text-center font-bold text-gray-900">
                  کنترل طراحی
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item, index) => (
                <tr
                  key={item.id}
                  className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                >
                  <td className="p-4 text-center text-gray-600">{index + 1}</td>
                  <td className="p-4 text-gray-800">
                    {item.product?.name ?? `#${item.product_id}`}
                  </td>
                  <td className="p-4 text-gray-500">
                    {item.substituted_product?.name ??
                      (item.substituted_product_id != null
                        ? `#${item.substituted_product_id}`
                        : "—")}
                  </td>
                  <td className="p-4 text-center text-gray-600">
                    {item.quantity != null
                      ? `${item.quantity} ${
                          item.unit_of_measure?.symbol ??
                          item.unit_of_measure?.name ??
                          ""
                        }`.trim()
                      : "—"}
                  </td>
                  <td className="p-4 text-center">
                    <button
                      type="button"
                      className="font-medium text-blue-600 hover:underline"
                      onClick={() => setPreviewProductId(item.product_id)}
                    >
                      مشاهده
                    </button>
                  </td>
                  <td className="p-4 text-center">
                    <Badge tone={DESIGN_CONTROL_TONE[item.design_control_status]}>
                      {item.design_control_status_label ??
                        item.design_control_status}
                    </Badge>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-gray-400">
                    جزئی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div>
          <Button
            variant="default"
            onClick={handleApprove}
            disabled={approvePart.isPending || rows.length === 0}
          >
            {approvePart.isPending ? "در حال تایید..." : "تایید بررسی BOM"}
          </Button>
        </div>
      </SectionCard>

      <ProductPreviewDrawer
        productId={previewProductId}
        onClose={() => setPreviewProductId(null)}
      />
    </div>
  );
}
