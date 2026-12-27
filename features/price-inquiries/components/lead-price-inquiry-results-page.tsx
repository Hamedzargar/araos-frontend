"use client";

import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { MediaImage } from "@/components/ui/media-image";
import { SectionCard } from "@/components/ui/section-card";
import { useLeadItems } from "@/features/leads/hooks/use-leads";
import type { LeadItem } from "@/features/leads/types";
import { LEAD_ITEM_TYPES, enumLabel } from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import { useSalePriceInquiries } from "../hooks/use-price-inquiries";

const ITEM_STATUS_TONES: Record<
  string,
  "gray" | "blue" | "green" | "amber" | "red"
> = {
  draft: "gray",
  pending_price: "amber",
  priced: "green",
  awaiting_data_entry: "blue",
  awaiting_supply_price: "amber",
  ready: "green",
  cancelled: "red",
};

const ITEM_STATUS_LABELS: Record<string, string> = {
  draft: "پیش‌نویس",
  pending_price: "در انتظار استعلام کالا",
  priced: "قیمت مورد تایید این است",
  awaiting_data_entry: "در انتظار ورود اطلاعات",
  awaiting_supply_price: "در انتظار قیمت تامین",
  ready: "آماده",
  cancelled: "لغو شده",
};

const INQUIRY_STATUS_TONES: Record<
  string,
  "gray" | "blue" | "green" | "amber" | "red"
> = {
  pending: "amber",
  quoted: "green",
  expired: "red",
  cancelled: "gray",
};

function itemName(item: LeadItem) {
  if (item.type === "bundle") return item.bundle?.name ?? `محصول #${item.id}`;
  if (item.type === "custom_product")
    return item.custom_name ?? `کالای سفارشی #${item.id}`;
  if (item.type === "blueroom") return "بلو‌روم";
  return item.product?.name ?? `کالا #${item.id}`;
}

function itemImage(item: LeadItem) {
  if (item.type === "bundle") return item.bundle?.featured_image ?? null;
  if (item.type === "custom_product") return item.custom_photo_url ?? null;
  return item.product?.featured_image ?? null;
}

/** Meeting-scoped view: selected items + their status + price-inquiry results. */
export function LeadPriceInquiryResultsPage({ leadId }: { leadId: number }) {
  const { data: itemsData, isLoading: itemsLoading } = useLeadItems(leadId);
  const { data: inquiriesData, isLoading: inquiriesLoading } =
    useSalePriceInquiries({ lead_id: leadId, per_page: 100 });

  // sady: آیتم‌های استعلام‌نشده (draft) فقط در لیست علاقه‌مندی‌ها نمایش داده می‌شوند
  const items = (itemsData?.items ?? []).filter(
    (item) => item.status !== "draft"
  );
  const inquiries = inquiriesData?.data ?? [];
  const loading = itemsLoading || inquiriesLoading;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="نتایج استعلام کالا"
        description="وضعیت کالاها/محصولات انتخاب‌شده و نتایج استعلام کالا"
      />

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : items.length === 0 && inquiries.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          کالا/محصولی ثبت نشده است.
        </p>
      ) : (
        <>
          <SectionCard title="کالاها/محصولات انتخاب‌شده">
            {items.length === 0 ? (
              <p className="text-sm text-gray-500">کالا/محصولی ثبت نشده است.</p>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 p-3"
                  >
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
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {itemName(item)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {enumLabel(LEAD_ITEM_TYPES, item.type)} · تعداد:{" "}
                          {item.quantity}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {/* sady: نمایش تمیز قیمت تاییدشده و تاریخ اعتبار استعلام */}
                      {item.status === "priced" &&
                        item.approved_unit_price != null && (
                          <div className="flex flex-wrap items-center gap-2 rounded-lg bg-green-50 px-3 py-2">
                            <span className="text-[11px] text-gray-500">
                              قیمت تاییدشده:
                            </span>
                            <span className="text-sm font-bold text-gray-900">
                              {formatPrice(item.approved_unit_price)} ریال
                            </span>
                            {item.approved_total_price != null &&
                              item.quantity > 1 && (
                                <>
                                  <span className="h-4 w-px bg-gray-300" />
                                  <span className="text-[11px] text-gray-500">
                                    جمع:{" "}
                                    <span className="font-bold text-gray-900">
                                      {formatPrice(item.approved_total_price)}{" "}
                                      ریال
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
                      <Badge tone={ITEM_STATUS_TONES[item.status] ?? "gray"}>
                        {ITEM_STATUS_LABELS[item.status] ?? item.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* sady: اگر استعلامی ثبت نشده، بخش نتایج استعلام نمایش داده نشود */}
          {inquiries.length > 0 && (
          <SectionCard title="نتایج استعلام کالا">
            {(
              <div className="space-y-4">
                {inquiries.map((inquiry) => (
                  <div
                    key={inquiry.id}
                    className="rounded-xl border border-gray-200 p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {inquiry.product?.name ?? `#${inquiry.product_id}`}
                        </p>
                        <p className="text-xs text-gray-500">
                          تعداد: {inquiry.quantity}
                          {inquiry.description
                            ? ` · ${inquiry.description}`
                            : ""}
                        </p>
                      </div>
                      <Badge
                        tone={INQUIRY_STATUS_TONES[inquiry.status] ?? "gray"}
                      >
                        {inquiry.status_label ?? inquiry.status}
                      </Badge>
                    </div>

                    <div className="mt-3 space-y-2">
                      {(inquiry.quotes ?? []).length === 0 ? (
                        <p className="text-xs text-gray-500">
                          پیشنهادی ثبت نشده است.
                        </p>
                      ) : (
                        (inquiry.quotes ?? []).map((quote, index) => (
                          <div
                            key={quote.id ?? `${quote.supplier_id}-${index}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs"
                          >
                            <span className="font-medium text-gray-800">
                              {quote.supplier?.name ??
                                `تامین‌کننده #${quote.supplier_id}`}
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-gray-900">
                                {quote.price != null
                                  ? `${formatPrice(quote.price)} ریال`
                                  : "قیمت ثبت نشده"}
                              </span>
                              {quote.expires_at && (
                                <>
                                  <span className="h-4 w-px bg-gray-300" />
                                  <span className="text-[11px] text-gray-600">
                                    اعتبار تا: {quote.expires_at}
                                  </span>
                                </>
                              )}
                              {quote.lead_time_days != null && (
                                <>
                                  <span className="h-4 w-px bg-gray-300" />
                                  <span className="text-[11px] text-gray-500">
                                    آماده‌سازی: {quote.lead_time_days} روز
                                  </span>
                                </>
                              )}
                              {quote.description && (
                                <>
                                  <span className="h-4 w-px bg-gray-300" />
                                  <span className="text-[11px] text-gray-500">
                                    {quote.description}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
          )}
        </>
      )}
    </div>
  );
}
