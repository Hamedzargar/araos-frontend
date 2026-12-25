"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Pencil } from "lucide-react";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { cn, formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { PageHeader } from "@/components/layout/page-header";
import { BundleIdentityHeader } from "@/components/layout/bundle-identity-header";
import {
  canManageSalePricing,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useSalePricingBundle,
  useSimulateBundle,
} from "../hooks/use-sale-pricing";
import {
  MIN_PROFIT_MARGIN,
  type MoneyValue,
  type SalePricingNode,
  type SalePricingProductRow,
  type SimulateBundleRequest,
} from "../types";
import { ProfitMargin } from "./profit-margin";
import { SalePriceModal } from "./sale-price-modal";

function formatRial(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

function formatDollar(value: number | null | undefined) {
  return value != null ? `$ ${value.toFixed(2)}` : "—";
}

function formatMoney(value?: MoneyValue | null) {
  if (!value) return "—";
  return formatRial(value.rial);
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new DateObject({
    date: value,
    calendar: persian,
    locale: persian_fa,
  });
  return date.isValid ? date.format("D MMMM YYYY، HH:mm") : value;
}

function nodeName(node: SalePricingNode) {
  return node.name ?? `کالا #${node.product_id}`;
}

function nodeBadge(node: SalePricingNode): string | null {
  if (node.badge) return node.badge;
  if (node.type === "branding") return "برندینگ";
  if (node.type === "alternative") return "جایگزین";
  if (node.is_custom_design || node.change_type === "custom_design")
    return "طراحی اختصاصی";
  if (node.change_type === "alternative") return "جایگزین";
  return null;
}

const ROLE_LABELS: Record<string, string> = {
  bom: "اصلی",
  main: "اصلی",
  branding: "برندینگ",
  alternative: "جایگزین",
};

function StatBox({
  title,
  value,
  hint,
  tone,
}: {
  title: string;
  value: ReactNode;
  hint?: ReactNode;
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
      {hint && <div className="mt-0.5 text-[11px] text-gray-400">{hint}</div>}
    </div>
  );
}

/** Bundle sale-pricing page — base price, option switcher and per-product pricing. */
export function BundleSalePricingPage({ bundleId }: { bundleId: number }) {
  const { data: permissions } = usePermissions();
  const canManage = canManageSalePricing(permissions);
  const { data: bundle, isLoading } = useSalePricingBundle(bundleId);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalRow, setModalRow] = useState<SalePricingProductRow | null>(null);
  const [selectedAlternatives, setSelectedAlternatives] = useState<
    Record<number, number | null>
  >({});
  const [customDesignNeeded, setCustomDesignNeeded] = useState<
    Record<number, boolean>
  >({});
  const [brandingNeeded, setBrandingNeeded] = useState<Record<number, boolean>>(
    {}
  );

  const simulatePayload = useMemo<SimulateBundleRequest>(() => {
    const alternatives = Object.entries(selectedAlternatives)
      .filter(([, productId]) => productId != null)
      .map(([bomItemId, productId]) => ({
        bundle_bom_item_id: Number(bomItemId),
        product_id: productId as number,
      }));
    const custom_design = Object.entries(customDesignNeeded)
      .filter(([, needed]) => needed)
      .map(([bomItemId]) => ({
        bundle_bom_item_id: Number(bomItemId),
        needed: true,
      }));
    const branding = Object.entries(brandingNeeded)
      .filter(([, needed]) => needed)
      .map(([brandingId]) => ({
        bundle_branding_id: Number(brandingId),
        needed: true,
      }));
    return { alternatives, custom_design, branding };
  }, [selectedAlternatives, customDesignNeeded, brandingNeeded]);

  const { data: simulated, isFetching: simulating } = useSimulateBundle(
    bundleId,
    simulatePayload,
    !!bundle
  );

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!bundle) return null;

  const nodes = bundle.nodes ?? [];
  const brandings = bundle.brandings ?? [];
  const alternatives = bundle.alternatives ?? [];

  const alternativesByBomItem = new Map<number, SalePricingNode[]>();
  alternatives.forEach((alt) => {
    if (alt.bom_item_id == null) return;
    const list = alternativesByBomItem.get(alt.bom_item_id) ?? [];
    list.push(alt);
    alternativesByBomItem.set(alt.bom_item_id, list);
  });

  const alternativeNodes = nodes.filter(
    (node) => node.change_type === "alternative"
  );
  const customDesignNodes = nodes.filter(
    (node) => node.is_custom_design || node.change_type === "custom_design"
  );
  const hasSwitcher =
    alternativeNodes.length > 0 ||
    customDesignNodes.length > 0 ||
    brandings.length > 0;

  const isSellable = bundle.is_sellable === true;
  const description =
    bundle.description ??
    bundle.site_description ??
    bundle.sale_description ??
    bundle.brief_description;

  const configuredSupply = simulated?.supply_price ?? bundle.supply_price;
  const configuredSale = simulated?.sale_price ?? bundle.sale_price;
  const configuredBundle = simulated?.bundle_price ?? bundle.bundle_price;
  const configuredMargin = simulated?.profit_margin ?? bundle.profit_margin;
  const configuredFees = simulated?.extra_fees_amount ?? null;
  const requiredMoq = simulated?.required_moq ?? null;
  const missingProductIds = simulated?.missing_product_ids ?? [];
  const lines = simulated?.lines ?? [];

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

  const renderPriceButton = (node: SalePricingNode) =>
    node.inquiry_id != null ? (
      <Button
        variant="ghost"
        size="sm"
        className="border border-gray-300"
        disabled={
          !canManage ||
          (node.supply_price.rial == null && node.supply_price.dollar == null)
        }
        onClick={() => openPriceModal(node)}
      >
        <Pencil className="h-3.5 w-3.5" />
        قیمت کالا
      </Button>
    ) : (
      <span className="text-gray-400">—</span>
    );

  const allRows = [...nodes, ...brandings, ...alternatives];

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
        <StatBox title="تعداد اجزای BOM" value={`${nodes.length} قلم`} />
        <StatBox
          title="وضعیت محصول"
          value={isSellable ? "قابل فروش" : "غیرقابل فروش"}
        />
        <StatBox
          title="آخرین تغییر قیمت"
          value={formatDate(bundle.price_computed_at ?? bundle.updated_at)}
        />
      </div>

      {/* Base price */}
      <div className="rounded-xl border border-gray-200 p-4">
        <h2 className="mb-3 text-sm font-semibold text-gray-900">
          قیمت پایه محصول
        </h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <StatBox
            title="قیمت تامین پایه"
            value={formatMoney(bundle.supply_price)}
            hint={formatDollar(bundle.supply_price?.dollar)}
          />
          <StatBox
            title="قیمت فروش پایه"
            value={formatMoney(bundle.sale_price)}
            hint={formatDollar(bundle.sale_price?.dollar)}
          />
          <StatBox
            title="قیمت نهایی پایه"
            value={formatMoney(bundle.bundle_price)}
            hint={formatDollar(bundle.bundle_price?.dollar)}
          />
          <StatBox
            title="حاشیه سود پایه"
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

      {/* Option switcher */}
      {hasSwitcher && (
        <div className="rounded-xl border border-gray-200 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-gray-900">
              انتخاب گزینه‌ها
            </h2>
            {simulating && (
              <Loader2 className="h-4 w-4 animate-spin text-main-500" />
            )}
          </div>
          <div className="space-y-4">
            {alternativeNodes.map((node) => {
              const nodeAlternatives =
                alternativesByBomItem.get(node.id) ?? [];
              const selected = selectedAlternatives[node.id] ?? null;
              const options = [
                { value: "", label: `پیش‌فرض: ${nodeName(node)}` },
                ...nodeAlternatives.map((alt) => ({
                  value: String(alt.product_id),
                  label: nodeName(alt),
                })),
              ];
              return (
                <div
                  key={node.key}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_280px] sm:items-center"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {nodeName(node)}
                    </p>
                    <p className="text-xs text-gray-500">کالای جایگزین</p>
                  </div>
                  <Select
                    instanceId={`simulate-alt-${node.id}`}
                    options={options}
                    value={
                      options.find(
                        (o) => o.value === (selected != null ? String(selected) : "")
                      ) ?? options[0]
                    }
                    onChange={(opt) =>
                      setSelectedAlternatives((prev) => ({
                        ...prev,
                        [node.id]:
                          opt && opt.value !== ""
                            ? Number(opt.value)
                            : null,
                      }))
                    }
                  />
                </div>
              );
            })}

            {customDesignNodes.map((node) => (
              <div
                key={node.key}
                className="flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {nodeName(node)}
                  </p>
                  <p className="text-xs text-gray-500">
                    طراحی اختصاصی (حداقل سفارش را افزایش می‌دهد)
                  </p>
                </div>
                <Toggle
                  checked={customDesignNeeded[node.id] ?? false}
                  onChange={(checked) =>
                    setCustomDesignNeeded((prev) => ({
                      ...prev,
                      [node.id]: checked,
                    }))
                  }
                />
              </div>
            ))}

            {brandings.map((branding) => (
              <div
                key={branding.key}
                className="flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {nodeName(branding)}
                  </p>
                  <p className="text-xs text-gray-500">
                    افزودن برندینگ (اختیاری)
                  </p>
                </div>
                <Toggle
                  checked={brandingNeeded[branding.id] ?? false}
                  onChange={(checked) =>
                    setBrandingNeeded((prev) => ({
                      ...prev,
                      [branding.id]: checked,
                    }))
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Configured price */}
      <div className="rounded-xl border border-gray-200 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-gray-900">
            قیمت پیکربندی‌شده
          </h2>
          {simulating && (
            <Loader2 className="h-4 w-4 animate-spin text-main-500" />
          )}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <StatBox
            title="قیمت تامین"
            value={formatMoney(configuredSupply)}
            hint={formatDollar(configuredSupply?.dollar)}
          />
          <StatBox
            title="قیمت فروش"
            value={formatMoney(configuredSale)}
            hint={formatDollar(configuredSale?.dollar)}
          />
          <StatBox
            title="قیمت نهایی"
            value={formatMoney(configuredBundle)}
            hint={formatDollar(configuredBundle?.dollar)}
          />
          <StatBox
            title="هزینه خدمات"
            value={formatMoney(configuredFees)}
            hint={formatDollar(configuredFees?.dollar)}
          />
          <StatBox
            title="حاشیه سود"
            value={<ProfitMargin value={configuredMargin} />}
            tone={
              configuredMargin != null &&
              configuredMargin >= MIN_PROFIT_MARGIN
                ? "green"
                : "red"
            }
          />
        </div>
        {requiredMoq != null && (
          <p className="mt-3 text-xs text-gray-600">
            حداقل مقدار سفارش: <span className="font-semibold">{requiredMoq}</span>
          </p>
        )}
        {missingProductIds.length > 0 && (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
            کالاهای بدون قیمت فروش: {missingProductIds.join("، ")}
          </p>
        )}
        {lines.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-4 py-2 font-medium">نوع</th>
                  <th className="px-4 py-2 font-medium">کالا</th>
                  <th className="px-4 py-2 font-medium">تعداد</th>
                  <th className="px-4 py-2 font-medium">قیمت تامین</th>
                  <th className="px-4 py-2 font-medium">قیمت فروش</th>
                  <th className="px-4 py-2 font-medium">حاشیه سود</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {lines.map((line, index) => (
                  <tr key={`${line.type}-${line.product_id}-${index}`}>
                    <td className="px-4 py-2 text-gray-600">
                      {ROLE_LABELS[line.type] ?? line.type}
                    </td>
                    <td className="px-4 py-2 font-medium text-gray-900">
                      {line.name}
                    </td>
                    <td className="px-4 py-2 text-gray-600">{line.quantity}</td>
                    <td className="px-4 py-2 text-gray-700">
                      {formatMoney(line.supply_price)}
                    </td>
                    <td className="px-4 py-2 text-gray-700">
                      {formatMoney(line.sale_price)}
                    </td>
                    <td className="px-4 py-2">
                      <ProfitMargin value={line.profit_margin} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Cost breakdown table */}
      <div className="rounded-xl border border-gray-200">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">
            اجزای محصول و جزییات هزینه
          </h2>
          <span className="text-xs text-gray-400">
            برندینگ‌ها و جایگزین‌ها در قیمت پایه لحاظ نمی‌شوند.
          </span>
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
                <th className="px-4 py-2 font-medium">اختلاف قیمت</th>
                <th className="px-4 py-2 font-medium">تغییر قیمت کالا</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {allRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-center text-sm text-gray-400"
                  >
                    جزئی برای این محصول ثبت نشده است.
                  </td>
                </tr>
              ) : null}

              {allRows.map((node, index) => {
                const badge = nodeBadge(node);
                return (
                  <tr
                    key={node.key}
                    className={cn(
                      node.type === "alternative" && "bg-amber-50/40",
                      node.type === "branding" && "bg-blue-50/30"
                    )}
                  >
                    <td className="px-4 py-2 text-gray-500">{index + 1}</td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                          {nodeName(node)}
                        </span>
                        {badge && (
                          <Badge
                            tone={
                              node.type === "alternative"
                                ? "amber"
                                : node.type === "branding"
                                  ? "blue"
                                  : "gray"
                            }
                          >
                            {badge}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-gray-600">{node.quantity}</td>
                    <td className="px-4 py-2 text-gray-700">
                      {formatMoney(node.supply_price)}
                    </td>
                    <td className="px-4 py-2 text-gray-700">
                      {formatMoney(node.sale_price)}
                    </td>
                    <td className="px-4 py-2 text-gray-700">
                      {node.price_delta
                        ? formatMoney(node.price_delta)
                        : "—"}
                    </td>
                    <td className="px-4 py-2">{renderPriceButton(node)}</td>
                  </tr>
                );
              })}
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
          <StatBox
            title="قیمت خالص"
            value={formatMoney(configuredSupply)}
            hint={formatDollar(configuredSupply?.dollar)}
          />
          <StatBox
            title="قیمت فروش (سیستمی)"
            value={formatMoney(configuredSale)}
            hint={formatDollar(configuredSale?.dollar)}
          />
          <StatBox title="حداقل حاشیه سود" value={`${MIN_PROFIT_MARGIN}٪`} />
          <StatBox
            title="حاشیه سود فعلی"
            value={<ProfitMargin value={configuredMargin} />}
            tone={
              configuredMargin != null &&
              configuredMargin >= MIN_PROFIT_MARGIN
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
