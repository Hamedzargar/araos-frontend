"use client";

import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MediaImage } from "@/components/ui/media-image";
import { Modal } from "@/components/ui/modal";
import {
  LEAD_ITEM_COMPONENT_STATUSES,
  LEAD_ITEM_STATUSES,
  LEAD_ITEM_TYPES,
  enumLabel,
} from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import { useLeadItems } from "../hooks/use-leads";
import type { LeadItem } from "../types";

const STATUS_TONES: Record<string, "gray" | "blue" | "green" | "amber" | "red"> = {
  draft: "gray",
  pending_price: "amber",
  priced: "green",
  awaiting_data_entry: "blue",
  awaiting_supply_price: "amber",
  ready: "green",
  cancelled: "red",
  expired: "red",
};

function itemName(item: LeadItem) {
  if (item.type === "bundle") return item.bundle?.name ?? `محصول #${item.id}`;
  if (item.type === "custom_product") return item.custom_name ?? `کالای جدید #${item.id}`;
  if (item.type === "blueroom") return "بلو‌روم";
  return item.product?.name ?? `کالا #${item.id}`;
}

function itemImage(item: LeadItem) {
  if (item.type === "bundle") return item.bundle?.featured_image ?? null;
  if (item.type === "custom_product") return item.custom_photo_url ?? null;
  return item.product?.featured_image ?? null;
}

/** sady: مودال نمایش خواندنی اقلام لید با همان ظاهر لیست Funnel 3 */
export function LeadItemsViewModal({
  leadId,
  open,
  onClose,
}: {
  leadId: number;
  open: boolean;
  onClose: () => void;
}) {
  const { data, isLoading } = useLeadItems(leadId, undefined);
  const items = data?.items ?? [];

  return (
    <Modal open={open} onClose={onClose} title="کالاها/محصولات انتخاب‌شده" size="xl">
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : items.length === 0 ? (
          <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
            کالا/محصولی ثبت نشده است.
          </p>
        ) : (
          items.map((item) => {
            // sady: قیمت فروش یا قیمت تامین برای تشخیص بج وضعیت
            const hasSale = item.sale_unit_price != null;
            const hasSupplier = item.approved_unit_price != null;
            return (
            <div key={item.id} className="space-y-3 rounded-xl border border-gray-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-[10px] text-gray-400">
                    {itemImage(item) ? (
                      <MediaImage
                        src={itemImage(item) as string}
                        alt={itemName(item)}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-center">
                        {enumLabel(LEAD_ITEM_TYPES, item.type)}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{itemName(item)}</p>
                      <p className="text-xs text-gray-500">
                        {enumLabel(LEAD_ITEM_TYPES, item.type)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <label className="text-xs text-gray-500">تعداد:</label>
                      <span className="rounded-lg border border-gray-200 px-3 py-1 text-sm font-medium text-gray-800">
                        {item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {item.status !== "draft" && hasSale && (
                    <Badge tone="green">قیمت مورد تایید این است</Badge>
                  )}
                  {item.status !== "draft" && !hasSale && hasSupplier && (
                    <Badge tone="blue">قیمت استعلام</Badge>
                  )}
                  {item.status !== "draft" && !hasSale && !hasSupplier &&
                    !(item.type === "bundle" && item.status === "pending_price") && (
                      item.status === "pending_price" ? (
                        // sady: تا وقتی قیمت تامین نیامده، آیتم در انتظار قیمت تامین است
                        <Badge tone="amber">در انتظار قیمت تامین</Badge>
                      ) : (
                        <Badge tone={STATUS_TONES[item.status] ?? "gray"}>
                          {enumLabel(LEAD_ITEM_STATUSES, item.status)}
                        </Badge>
                      )
                    )}
                  {item.status !== "draft" &&
                    item.price_status &&
                    item.price_status !== item.status &&
                    !(item.type === "bundle" && item.price_status === "pending_price") && (
                      <Badge tone={STATUS_TONES[item.price_status] ?? "gray"}>
                        {enumLabel(LEAD_ITEM_COMPONENT_STATUSES, item.price_status)}
                      </Badge>
                    )}
                </div>
              </div>

              {item.status === "priced" && item.approved_unit_price != null && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg bg-green-50 px-3 py-2">
                  <span className="text-[11px] text-gray-500">قیمت مورد تایید:</span>
                  <span className="text-sm font-bold text-gray-900">
                    {formatPrice(item.approved_unit_price)} ریال
                  </span>
                  {item.approved_total_price != null && item.quantity > 1 && (
                    <>
                      <span className="h-4 w-px bg-gray-300" />
                      <span className="text-[11px] text-gray-500">
                        جمع:{" "}
                        <span className="font-bold text-gray-900">
                          {formatPrice(item.approved_total_price)} ریال
                        </span>
                      </span>
                    </>
                  )}
                  {item.approved_price_expires_at && (
                    <>
                      <span className="h-4 w-px bg-gray-300" />
                      <span className="text-[11px] text-gray-600">
                        اعتبار تا: {item.approved_price_expires_at}
                      </span>
                    </>
                  )}
                </div>
              )}

              {item.components && item.components.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg bg-gray-50 p-3">
                  <span className="text-xs font-medium text-gray-600">اجزا:</span>
                  {item.components.map((component) => (
                    <span
                      key={component.id}
                      className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2 py-1 text-xs text-gray-700"
                    >
                      {component.product?.featured_image && (
                        <span className="relative h-4 w-4 shrink-0 overflow-hidden rounded-full">
                          <MediaImage
                            src={component.product.featured_image}
                            alt={component.product.name}
                            fill
                            sizes="16px"
                            className="object-cover"
                          />
                        </span>
                      )}
                      {component.product?.name ?? `#${component.id}`} × {component.quantity}
                      {component.status !== "pending_price" && (
                        <Badge tone={STATUS_TONES[component.status] ?? "gray"}>
                          {enumLabel(LEAD_ITEM_COMPONENT_STATUSES, component.status)}
                        </Badge>
                      )}
                    </span>
                  ))}
                </div>
              )}

              {item.data_entry_request && (
                <div className="flex items-center justify-between rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700">
                  <span>درخواست ورود اطلاعات: {item.data_entry_request.name}</span>
                </div>
              )}
            </div>
            );
          })
        )}
      </div>
    </Modal>
  );
}
