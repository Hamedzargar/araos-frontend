"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Pencil } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { BundleIdentityHeader } from "@/components/layout/bundle-identity-header";
import { useSalePricingBundle } from "../hooks/use-sale-pricing";
import {
  MIN_PROFIT_MARGIN,
  type BundleSalePricingProduct,
  type SalePricingProductRow,
} from "../types";
import { ProfitMargin } from "./profit-margin";
import { SalePriceModal } from "./sale-price-modal";

function formatToman(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} تومان` : "—";
}

function formatRial(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

/** The API may send a relative label ("26 دقیقه پیش") or an ISO date. */
function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("fa-IR");
}

function productName(item: BundleSalePricingProduct) {
  return (
    item.name ??
    item.product?.display_name ??
    item.product?.name ??
    `کالا #${item.product_id}`
  );
}

function productUnit(item: BundleSalePricingProduct) {
  return (
    item.product?.unit_of_measure?.symbol ??
    item.product?.unit_of_measure?.name ??
    ""
  );
}

function StatBox({
  title,
  value,
  tone,
}: {
  title: string;
  value: ReactNode;
  tone?: "green" | "red";
}) {
  return (
    <div
      className={cn(
        "flex-1 rounded-xl border px-4 py-3",
        tone === "green" && "border-green-200 bg-green-50",
        tone === "red" && "border-red-200 bg-red-50",
        !tone && "border-gray-200 bg-white"
      )}
    >
      <p className="text-xs text-gray-500">{title}</p>
      <div className="mt-1 text-sm font-semibold text-gray-900">{value}</div>
    </div>
  );
}

/** Bundle sale-pricing page — identity, cost breakdown and per-product pricing. */
export function BundleSalePricingPage({ bundleId }: { bundleId: number }) {
  const { data: bundle, isLoading } = useSalePricingBundle(bundleId);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalRow, setModalRow] = useState<SalePricingProductRow | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!bundle) return null;

  const productLines = bundle.products.filter((p) => !p.is_service);
  const serviceLines = bundle.products.filter((p) => p.is_service);

  const itemsSupplyToman = productLines.reduce(
    (sum, p) => sum + (p.supply_price.toman ?? 0) * p.quantity,
    0
  );
  const itemsSaleToman = productLines.reduce(
    (sum, p) => sum + (p.sale_price.toman ?? 0) * p.quantity,
    0
  );

  const feePercent = bundle.extra_fees ?? 0;
  const feesSupplyToman = itemsSupplyToman * (feePercent / 100);
  const feesSaleToman = itemsSaleToman * (feePercent / 100);
  const netToman = itemsSupplyToman + feesSupplyToman;
  const saleToman = itemsSaleToman + feesSaleToman;

  const isSellable = bundle.is_sellable === true;
  const description =
    bundle.site_description ?? bundle.sale_description ?? bundle.brief_description;
  const showDerivedService = serviceLines.length === 0 && feesSupplyToman > 0;
  const serviceRowCount = serviceLines.length + (showDerivedService ? 1 : 0);
  const totalRowNumber = productLines.length + serviceRowCount + 1;

  const openPriceModal = (item: BundleSalePricingProduct) => {
    if (item.inquiry_id == null) return;
    setModalRow({
      inquiry_id: item.inquiry_id,
      product_id: item.product_id,
      product: item.product,
      supply_price: item.supply_price,
      sale_price: item.sale_price,
      profit_margin: item.profit_margin,
      bundles_count: item.bundles_count,
    });
    setModalOpen(true);
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="جزییات محصول"
        description="مشاهده جزییات مرتبط با محصول و قیمت‌گذاری"
      >
        <Link
          href="/dashboard/sale-pricing"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          <ArrowRight className="h-4 w-4" />
          بازگشت
        </Link>
      </PageHeader>

      {/* Product identification */}
      <BundleIdentityHeader
        name={bundle.name}
        description={description}
        image={bundle.featured_image}
        badge={
          <Badge tone={isSellable ? "green" : "gray"}>
            {isSellable ? "قابل فروش" : "غیرقابل فروش"}
          </Badge>
        }
      />

      {/* Details summary */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <StatBox title="تعداد اجزای BOM" value={`${bundle.products.length} قلم`} />
        <StatBox
          title="وضعیت محصول"
          value={isSellable ? "قابل فروش" : "غیرقابل فروش"}
        />
        <StatBox
          title="آخرین تغییر قیمت"
          value={formatDate(bundle.price_computed_at ?? bundle.updated_at)}
        />
      </div>

      {/* Financial summary */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <StatBox title="جمع اقلام تامین" value={formatToman(itemsSupplyToman)} />
        <StatBox title="هزینه خدمات و آماده‌سازی" value={formatToman(feesSupplyToman)} />
        <StatBox title="قیمت خالص" value={formatToman(netToman)} />
        <StatBox title="قیمت فروش" value={formatToman(saleToman)} />
      </div>

      {/* Cost breakdown table */}
      <div className="rounded-xl border border-gray-200">
        <div className="border-b border-gray-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">
            اجزای محصول و جزییات هزینه
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-4 py-2 font-medium">#</th>
                <th className="px-4 py-2 font-medium">کالا</th>
                <th className="px-4 py-2 font-medium">تعداد</th>
                <th className="px-4 py-2 font-medium">قیمت تامین</th>
                <th className="px-4 py-2 font-medium">قیمت فروش</th>
                <th className="px-4 py-2 font-medium">تغییر قیمت کالا</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {productLines.map((item, index) => (
                <tr key={item.bom_item_id}>
                  <td className="px-4 py-2 text-gray-500">{index + 1}</td>
                  <td className="px-4 py-2 font-medium text-gray-900">
                    {productName(item)}
                  </td>
                  <td className="px-4 py-2 text-gray-600">
                    {item.quantity} {productUnit(item)}
                  </td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(item.supply_price.toman)}
                  </td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(item.sale_price.toman)}
                  </td>
                  <td className="px-4 py-2">
                    {item.inquiry_id != null ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="border border-gray-300"
                        onClick={() => openPriceModal(item)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        قیمت کالا
                      </Button>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))}

              {serviceLines.map((item, index) => (
                <tr key={item.bom_item_id}>
                  <td className="px-4 py-2 text-gray-500">
                    {productLines.length + index + 1}
                  </td>
                  <td className="px-4 py-2 font-medium text-gray-900">
                    {productName(item)}
                  </td>
                  <td className="px-4 py-2 text-gray-600">-</td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(item.supply_price.toman)}
                  </td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(item.sale_price.toman)}
                  </td>
                  <td className="px-4 py-2 text-gray-400">—</td>
                </tr>
              ))}

              {showDerivedService && (
                <tr>
                  <td className="px-4 py-2 text-gray-500">
                    {productLines.length + serviceLines.length + 1}
                  </td>
                  <td className="px-4 py-2 font-medium text-gray-900">خدمات</td>
                  <td className="px-4 py-2 text-gray-600">-</td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(feesSupplyToman)}
                  </td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(feesSaleToman)}
                  </td>
                  <td className="px-4 py-2 text-gray-400">—</td>
                </tr>
              )}

              <tr className="bg-gray-100 font-semibold">
                <td className="px-4 py-2 text-gray-500">{totalRowNumber}</td>
                <td className="px-4 py-2 text-gray-900">جمع هزینه‌ها</td>
                <td className="px-4 py-2 text-gray-600">-</td>
                <td className="px-4 py-2 text-gray-900">{formatRial(netToman)}</td>
                <td className="px-4 py-2 text-gray-900">{formatRial(saleToman)}</td>
                <td className="px-4 py-2 text-gray-400">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Final price status */}
      <div className="rounded-xl border border-gray-200 p-4">
        <h2 className="mb-3 text-sm font-semibold text-gray-900">
          وضعیت نهایی قیمت محصول
        </h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <StatBox title="قیمت خالص" value={formatRial(netToman)} />
          <StatBox title="قیمت فروش (سیستمی)" value={formatRial(saleToman)} />
          <StatBox title="حداقل حاشیه سود" value={`${MIN_PROFIT_MARGIN}٪`} />
          <StatBox
            title="حاشیه سود فعلی"
            value={<ProfitMargin value={bundle.profit_margin} />}
            tone={
              bundle.profit_margin != null &&
              bundle.profit_margin >= MIN_PROFIT_MARGIN
                ? "green"
                : "red"
            }
          />
        </div>
      </div>

      <SalePriceModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        row={modalRow}
      />
    </div>
  );
}
