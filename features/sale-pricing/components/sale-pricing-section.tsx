"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Tabs } from "@/components/ui/tabs";
import { ProductsTab } from "./products-tab";
import { BundlesTab } from "./bundles-tab";

const TABS = [
  { key: "products", label: "کالاها" },
  { key: "bundles", label: "باندل‌ها" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

/** Sale-side pricing — Products and Bundles tabs. */
export function SalePricingSection() {
  const [tab, setTab] = useState<TabKey>("products");

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="قیمت‌گذاری فروش"
        description="قیمت فروش کالاها را ثبت کنید؛ قیمت و حاشیه سود باندل‌ها به‌صورت خودکار محاسبه می‌شود."
      />

      <Tabs items={TABS} value={tab} onChange={setTab} variant="content" />

      {tab === "products" ? <ProductsTab /> : <BundlesTab />}
    </div>
  );
}
