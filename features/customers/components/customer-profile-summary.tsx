import { Badge } from "@/components/ui/badge";
import { InfoTile } from "@/components/ui/info-tile";
import { cn, formatPrice } from "@/lib/utils";
import type { Customer } from "../types";

function formatActiveSince(value?: string) {
  if (!value) return "—";
  if (/^1[34]\d{2}\//.test(value)) return `فعال از ${value}`;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `فعال از ${date.toLocaleDateString("fa-IR", {
    month: "long",
    year: "numeric",
  })}`;
}

const LOYALTY_BADGE_CLASSES: Record<string, string> = {
  purple: "border-purple-200 bg-purple-50 text-purple-700",
  green: "border-green-200 bg-green-50 text-green-700",
  blue: "border-blue-200 bg-blue-50 text-blue-700",
  gray: "border-gray-200 bg-gray-100 text-gray-700",
};

const LOYALTY_DOT_CLASSES: Record<string, string> = {
  purple: "bg-purple-500",
  green: "bg-green-500",
  blue: "bg-blue-500",
  gray: "bg-gray-500",
};

function loyaltyTone(tier?: string | null) {
  if (tier === "vip") return "purple";
  if (tier === "loyal") return "green";
  if (tier === "regular") return "blue";
  return "gray";
}

export function CustomerProfileSummary({ customer }: { customer: Customer }) {
  const stats = customer.profile_stats;
  const displayName = customer.trade_name || customer.legal_name;
  const tone = loyaltyTone(stats?.loyalty_tier);
  const loyaltyLabel =
    stats?.loyalty_label ??
    (customer.is_verified ? "مشتری وفادار" : "در انتظار تایید");

  return (
    <div className="flex flex-col items-center gap-6 rounded-xl border border-gray-200 p-6 md:flex-row">
      <div className="flex w-full flex-1 flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-gray-900">{displayName}</h2>
          <Badge
            tone="gray"
            className={cn(
              "gap-1.5 border px-3 py-1 text-[11px]",
              LOYALTY_BADGE_CLASSES[tone]
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                LOYALTY_DOT_CLASSES[tone]
              )}
            />
            {loyaltyLabel}
          </Badge>
        </div>

        <span className="text-[10px] text-gray-400">
          {formatActiveSince(customer.created_at)}
        </span>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <InfoTile
            label="ارزش کل خرید"
            value={`${formatPrice(stats?.total_purchase_amount ?? 0)} ریال`}
          />
          <InfoTile
            label="تعداد سفارش‌ها"
            value={`${formatPrice(stats?.orders_count ?? 0)} عدد`}
          />
          <InfoTile
            label="آخرین خرید"
            value={stats?.last_purchase_date ?? "—"}
          />
        </div>
      </div>

      <div className="flex w-32 shrink-0 flex-col items-center justify-center gap-1 border-r border-gray-200 pl-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-green-100 text-3xl font-bold text-green-700">
          {stats?.satisfaction_score != null
            ? stats.satisfaction_score.toFixed(1)
            : "—"}
        </div>
        <span className="mt-1 w-full text-left text-[10px] text-gray-500">
          میانگین رضایت از ۱۰
        </span>
      </div>
    </div>
  );
}
