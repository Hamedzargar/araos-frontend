"use client";

// features/supply-orders/components/supply-order-detail-page.tsx
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Checklist, type ChecklistStep } from "@/components/ui/checklist";
import { SectionCard } from "@/components/ui/section-card";
import { useSupplyOrder } from "../hooks/use-supply-orders";
import {
  SupplyComponentHeader,
  SupplyComponentSpecs,
} from "./supply-component-info";
import type { SupplyOrderStage, SupplyStageStatus } from "../types";

const STAGE_META: Record<
  SupplyStageStatus,
  Pick<ChecklistStep, "status" | "statusTone" | "done">
> = {
  pending: { status: "pending", statusTone: "gray", done: false },
  in_progress: { status: "current", statusTone: "blue", done: false },
  done: { status: "done", statusTone: "green", done: true },
  rejected: { status: "rejected", statusTone: "red", done: false },
};

const STAGE_ACTION: Record<SupplyStageStatus, string> = {
  pending: "باز کردن",
  in_progress: "ادامه",
  done: "نمایش",
  rejected: "ویرایش",
};

export function SupplyOrderDetailPage({ orderId }: { orderId: number }) {
  const router = useRouter();
  const { data: order, isLoading } = useSupplyOrder(orderId);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) {
    return <p className="text-sm text-gray-500">سفارش یافت نشد.</p>;
  }

  const stages = order.stages ?? [];
  const doneCount =
    order.stages_progress?.done ??
    stages.filter((stage) => stage.status === "done").length;
  const supplierName = order.supplier?.name ?? order.supplier_name;

  const openStage = (stage: SupplyOrderStage) => {
    if (stage.key === "buying") {
      router.push(`/dashboard/supply-orders/${orderId}/buying`);
    } else {
      toast.info("این بخش به‌زودی اضافه می‌شود.");
    }
  };

  const steps: ChecklistStep[] = stages.map((stage) => {
    const meta = STAGE_META[stage.status] ?? STAGE_META.pending;
    return {
      key: stage.key,
      title: stage.label,
      description: stage.notes ?? undefined,
      ...meta,
      statusLabel: stage.status_label,
      action: (
        <Button variant="outline" size="sm" onClick={() => openStage(stage)}>
          {STAGE_ACTION[stage.status] ?? "باز کردن"}
        </Button>
      ),
    };
  });

  return (
    <div className="flex w-full flex-col gap-4">
      {(order.items ?? []).map((item) => (
        <SectionCard key={item.id} contentClassName="flex flex-col gap-6 p-6">
          <SupplyComponentHeader
            item={item}
            onDetails={() =>
              router.push(`/dashboard/products/${item.product_id}`)
            }
          />
          <SupplyComponentSpecs item={item} supplierName={supplierName} />
        </SectionCard>
      ))}

      <Checklist
        title="چک‌لیست خرید کالا"
        done={doneCount}
        total={stages.length}
        steps={steps}
        className="bg-white"
      />
    </div>
  );
}

