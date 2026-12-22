"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Pencil } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { BundleIdentityHeader } from "@/components/layout/bundle-identity-header";
import {
  canManageSalePricing,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useSalePricingBundle } from "../hooks/use-sale-pricing";
import {
  MIN_PROFIT_MARGIN,
  type SalePricingNode,
  type SalePricingProductRow,
} from "../types";
import { ProfitMargin } from "./profit-margin";
import { SalePriceModal } from "./sale-price-modal";

function formatRial(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

/** The API may send a relative label ("26 دقیقه پیش") or an ISO date. */
function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("fa-IR");
}

function nodeName(node: SalePricingNode) {
  return node.name ?? `کالا #${node.product_id}`;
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
  const { data: permissions } = usePermissions();
  const canManage = canManageSalePricing(permissions);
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

  const nodes = bundle.nodes ?? [];
  // `alternative` rows are informational only — they never affect the totals.
  const costNodes = nodes.filter((n) => n.type !== "alternative");
  const alternativeNodes = nodes.filter((n) => n.type === "alternative");

  const itemsSupplyRial = costNodes.reduce(
    (sum, n) => sum + (n.supply_price?.rial ?? 0) * n.quantity,
    0
  );
  const itemsSaleRial = costNodes.reduce(
    (sum, n) => sum + (n.sale_price?.rial ?? 0) * n.quantity,
    0
  );

  const feePercent = bundle.extra_fees ?? 0;
  const feesSupplyRial = itemsSupplyRial * (feePercent / 100);
  const feesSaleRial = itemsSaleRial * (feePercent / 100);
  const netRial = itemsSupplyRial + feesSupplyRial;
  const saleRial = itemsSaleRial + feesSaleRial;

  const isSellable = bundle.is_sellable === true;
  const description =
    bundle.description ??
    bundle.site_description ??
    bundle.sale_description ??
    bundle.brief_description;
  const showDerivedService = feePercent > 0 && feesSupplyRial > 0;
  const totalRowNumber =
    costNodes.length +
    alternativeNodes.length +
    (showDerivedService ? 1 : 0) +
    1;

  const openPriceModal = (node: SalePricingNode) => {
    if (!canManage || node.inquiry_id == null) return;
    setModalRow({
      inquiry_id: node.inquiry_id,
      product_id: node.product_id,
      product: { id: node.product_id, name: nodeName(node) },
      supply_price: node.supply_price,
      sale_price: node.sale_price,
      profit_margin: node.profit_margin,
      bundles_count: node.bundles_count,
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
        <StatBox title="تعداد اجزای BOM" value={`${costNodes.length} قلم`} />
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
        <StatBox title="جمع اقلام تامین" value={formatRial(itemsSupplyRial)} />
        <StatBox
          title="هزینه خدمات و آماده‌سازی"
          value={formatRial(feesSupplyRial)}
        />
        <StatBox title="قیمت خالص" value={formatRial(netRial)} />
        <StatBox title="قیمت فروش" value={formatRial(saleRial)} />
      </div>

      {/* Cost breakdown table */}
      <div className="rounded-xl border border-gray-200">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">
            اجزای محصول و جزییات هزینه
          </h2>
          {alternativeNodes.length > 0 && (
            <span className="text-xs text-gray-400">
              ردیف‌های «جایگزین» در جمع هزینه‌ها لحاظ نمی‌شوند.
            </span>
          )}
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
              {costNodes.length === 0 && alternativeNodes.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-center text-sm text-gray-400"
                  >
                    جزئی برای این محصول ثبت نشده است.
                  </td>
                </tr>
              ) : null}

              {costNodes.map((node, index) => (
                <tr key={`${node.type}-${node.id}`}>
                  <td className="px-4 py-2 text-gray-500">{index + 1}</td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">
                        {nodeName(node)}
                      </span>
                      {node.type === "branding" && (
                        <Badge tone="blue">برندینگ</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-2 text-gray-600">{node.quantity}</td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(node.supply_price?.rial)}
                  </td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(node.sale_price?.rial)}
                  </td>
                  <td className="px-4 py-2">
                    {node.inquiry_id != null ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="border border-gray-300"
                        disabled={
                          !canManage ||
                          (node.supply_price.rial == null &&
                            node.supply_price.dollar == null)
                        }
                        onClick={() => openPriceModal(node)}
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

              {alternativeNodes.map((node, index) => (
                <tr key={`alt-${node.id}`} className="bg-amber-50/40">
                  <td className="px-4 py-2 text-gray-500">
                    {costNodes.length + index + 1}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">
                        {nodeName(node)}
                      </span>
                      <Badge tone="amber">جایگزین</Badge>
                    </div>
                  </td>
                  <td className="px-4 py-2 text-gray-600">{node.quantity}</td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(node.supply_price?.rial)}
                  </td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(node.sale_price?.rial)}
                  </td>
                  <td className="px-4 py-2 text-gray-400">—</td>
                </tr>
              ))}

              {showDerivedService && (
                <tr>
                  <td className="px-4 py-2 text-gray-500">
                    {costNodes.length + alternativeNodes.length + 1}
                  </td>
                  <td className="px-4 py-2 font-medium text-gray-900">خدمات</td>
                  <td className="px-4 py-2 text-gray-600">-</td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(feesSupplyRial)}
                  </td>
                  <td className="px-4 py-2 text-gray-700">
                    {formatRial(feesSaleRial)}
                  </td>
                  <td className="px-4 py-2 text-gray-400">—</td>
                </tr>
              )}

              <tr className="bg-gray-100 font-semibold">
                <td className="px-4 py-2 text-gray-500">{totalRowNumber}</td>
                <td className="px-4 py-2 text-gray-900">جمع هزینه‌ها</td>
                <td className="px-4 py-2 text-gray-600">-</td>
                <td className="px-4 py-2 text-gray-900">{formatRial(netRial)}</td>
                <td className="px-4 py-2 text-gray-900">{formatRial(saleRial)}</td>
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
          <StatBox title="قیمت خالص" value={formatRial(netRial)} />
          <StatBox title="قیمت فروش (سیستمی)" value={formatRial(saleRial)} />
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
