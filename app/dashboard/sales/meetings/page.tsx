import { Suspense } from "react";
import { SalesMeetingsCartable } from "@/features/sales-meetings/components/sales-meetings-cartable";

export default function SalesMeetingsPage() {
  return (
    <Suspense>
      <SalesMeetingsCartable />
    </Suspense>
  );
}
