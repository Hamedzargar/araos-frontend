"use client";

// features/supply-orders/components/supply-warehouse-approval-page.tsx
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { WarehouseApprovalPanel } from "./warehouse-approval-panel";

/** `warehouse_approval` stage page — wraps the shared warehouse operations panel. */
export function SupplyWarehouseApprovalPage({ orderId }: { orderId: number }) {
  const router = useRouter();
  const back = () => router.push(`/dashboard/supply-orders/${orderId}`);

  return (
    <div className="flex w-full flex-col gap-4">
      <SectionCard contentClassName="p-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" aria-label="بازگشت" onClick={back}>
            <ArrowRight className="h-4 w-4" />
          </Button>
          <h1 className="text-base font-bold text-gray-900">تایید انبار</h1>
        </div>
      </SectionCard>

      <WarehouseApprovalPanel orderId={orderId} onDone={back} />
    </div>
  );
}
