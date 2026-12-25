"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { formatPrice } from "@/lib/utils";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PriceInput } from "@/components/ui/price-input";
import {
  canManageSalePricing,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useSalePricePreview, useSaveSalePrice } from "../hooks/use-sale-pricing";
import { salePriceSchema } from "../schemas/sale-price.schema";
import type { SalePricingProductRow } from "../types";

const PREVIEW_DEBOUNCE_MS = 1000;

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

/** "۳,۸۵۰,۰۰۰ ریال - $ 7.20" (either side omitted when null). */
function moneyLine(
  rial: number | null | undefined,
  dollar: number | null | undefined
) {
  const parts: string[] = [];
  if (rial != null) parts.push(`${formatPrice(rial)} ریال`);
  if (dollar != null) parts.push(`$ ${dollar.toFixed(2)}`);
  return parts.length > 0 ? parts.join(" - ") : "—";
}

function InfoBox({
  title,
  value,
  muted = false,
}: {
  title: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5">
      <p className="text-[11px] text-gray-500">{title}</p>
      <p
        className={
          muted
            ? "mt-1 text-sm text-gray-400"
            : "mt-1 text-sm font-semibold text-gray-900"
        }
      >
        {value}
      </p>
    </div>
  );
}

/** "۳۸۵,۰۰۰,۰۰۰ ریال" (or "—" when null). */
function rialLine(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

const ROLE_LABELS: Record<string, string> = {
  main: "اصلی",
  branding: "برندینگ",
  alternative: "جایگزین",
};

/** "۳۵٪ ← ۲۸٪" — margin before → after (arrow points left in RTL). */
function MarginChange({
  from,
  to,
}: {
  from: number | null;
  to: number | null;
}) {
  if (from == null && to == null) return <span className="text-gray-400">—</span>;

  return (
    <span className="inline-flex items-center gap-1 text-xs text-gray-700">
      <span>{from != null ? `${from.toFixed(0)}%` : "—"}</span>
      <span className="text-gray-400">←</span>
      <span>{to != null ? `${to.toFixed(0)}%` : "—"}</span>
    </span>
  );
}

interface SalePriceModalProps {
  open: boolean;
  onClose: () => void;
  row: SalePricingProductRow | null;
}

/**
 * Sale price entry — entered in rial. The review is requested immediately on
 * open (against the current sale price, falling back to the supply price) and
 * re-requested 1s after the user stops editing. The backend derives the dollar
 * value on save.
 */
export function SalePriceModal({ open, onClose, row }: SalePriceModalProps) {
  const { data: permissions } = usePermissions();
  const canManage = canManageSalePricing(permissions);
  const [price, setPrice] = useState("");
  const [previewPrice, setPreviewPrice] = useState<number | null>(null);
  const [prevOpen, setPrevOpen] = useState(open);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset on open: seed the field with the current sale price and request the
  // review immediately (current sale price, else the supply price baseline).
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      const currentSale = row?.sale_price.rial ?? null;
      setPrice(currentSale != null ? String(currentSale) : "");
      setPreviewPrice(currentSale ?? row?.supply_price.rial ?? null);
    }
  }

  useEffect(() => {
    if (!open && debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  }, [open]);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    []
  );

  const handlePriceChange = (value: string) => {
    setPrice(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPreviewPrice(value ? Number(value) : null);
    }, PREVIEW_DEBOUNCE_MS);
  };

  const parsed = salePriceSchema.safeParse({ price_rial: price });
  const error = parsed.success ? null : parsed.error.issues[0]?.message;

  const { data: preview, isFetching } = useSalePricePreview(
    row?.inquiry_id ?? null,
    previewPrice,
    open
  );
  const saveSalePrice = useSaveSalePrice();

  const handleSave = () => {
    if (!canManage || !row || !parsed.success) return;
    saveSalePrice.mutate(
      { inquiryId: row.inquiry_id, priceRial: Number(price) },
      {
        onSuccess: () => {
          toast.success("قیمت فروش ثبت شد");
          onClose();
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      }
    );
  };

  const hasSalePrice =
    row?.sale_price.rial != null || row?.sale_price.dollar != null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="ثبت قیمت فروش"
      description={row?.product?.name ?? undefined}
    >
      <div className="space-y-4">
        <div className="flex gap-3">
          <InfoBox
            title="قیمت فعلی تامین/ارزی"
            value={moneyLine(row?.supply_price.rial, row?.supply_price.dollar)}
          />
          <InfoBox
            title="قیمت فعلی فروش/ارزی"
            value={
              hasSalePrice
                ? moneyLine(row?.sale_price.rial, row?.sale_price.dollar)
                : "ثبت نشده"
            }
            muted={!hasSalePrice}
          />
          <InfoBox
            title="محصولات مرتبط"
            value={`${row?.bundles_count ?? 0} محصول`}
          />
        </div>

        <FormField
          label="قیمت فروش (ریال)"
          error={error ?? undefined}
          hint={
            <span className="text-[10px] text-gray-400">
              مقدار دلاری به‌صورت خودکار محاسبه می‌شود
            </span>
          }
        >
          <PriceInput
            placeholder="مثال: ۳۰۰,۰۰۰ ریال"
            value={price}
            onValueChange={handlePriceChange}
          />
        </FormField>

        <div className="rounded-xl border border-gray-200">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2.5">
            <p className="text-sm font-semibold text-gray-900">
              اثر قیمت روی محصولات مرتبط
            </p>
            {isFetching && (
              <Loader2 className="h-4 w-4 animate-spin text-main-500" />
            )}
          </div>

          {!previewPrice || previewPrice <= 0 ? (
            <p className="px-4 py-6 text-center text-xs text-gray-400">
              برای مشاهده پیش‌نمایش، قیمت فروش را وارد کنید.
            </p>
          ) : !preview?.bundles?.length ? (
            <p className="px-4 py-6 text-center text-xs text-gray-400">
              این کالا در هیچ محصولی استفاده نشده است.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-gray-50 text-gray-700">
                  <tr>
                    <th className="px-4 py-2 font-medium">محصول</th>
                    <th className="px-4 py-2 font-medium">نقش</th>
                    <th className="px-4 py-2 font-medium">قیمت قبلی</th>
                    <th className="px-4 py-2 font-medium">قیمت فعلی</th>
                    <th className="px-4 py-2 font-medium">تغییر حاشیه سود</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {preview.bundles.map((bundle) => (
                    <tr
                      key={`${bundle.bundle_id}-${bundle.role}-${bundle.usage_id}`}
                    >
                      <td className="px-4 py-2 font-medium text-gray-900">
                        {bundle.bundle_name}
                      </td>
                      <td className="px-4 py-2 text-gray-600">
                        <span className="inline-flex items-center gap-1">
                          {ROLE_LABELS[bundle.role] ?? bundle.role}
                          {bundle.included_in_base_price && (
                            <span className="text-[10px] text-gray-400">
                              (پایه)
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-gray-700">
                        {rialLine(bundle.current.bundle_price_rial)}
                      </td>
                      <td className="px-4 py-2 text-gray-700">
                        {rialLine(bundle.after.bundle_price_rial)}
                      </td>
                      <td className="px-4 py-2">
                        <MarginChange
                          from={bundle.current.profit_margin}
                          to={bundle.after.profit_margin}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleSave}
            disabled={!canManage || !parsed.success || saveSalePrice.isPending}
          >
            {saveSalePrice.isPending ? "در حال ثبت..." : "ثبت قیمت فروش"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
