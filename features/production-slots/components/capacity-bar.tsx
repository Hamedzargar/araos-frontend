import { StackedBar } from "@/components/ui/stacked-bar";
import { formatPrice } from "@/lib/utils";

interface CapacityBarProps {
  /** Employee-minutes already committed by production (sales). */
  consumed: number;
  /** `total_capacity − consumed_capacity`. */
  remaining: number;
  /** Reserved for manual/critical batches. */
  critical: number;
  /** Share of the total kept as critical reserve (e.g. 0.3). */
  criticalRate: number;
  /** Capacity manual (admin) batches may consume (`= total_capacity`). */
  manualCeiling?: number;
}

const LEGEND_TONE_CLASSES = {
  dark: "bg-gray-800",
  green: "bg-green-500",
  red: "bg-red-500",
  gray: "bg-gray-400",
} as const;

function LegendItem({
  tone,
  label,
}: {
  tone: keyof typeof LEGEND_TONE_CLASSES;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1">
      <span className={`block h-2 w-2 rounded-sm ${LEGEND_TONE_CLASSES[tone]}`} />
      {label}
    </div>
  );
}

/** Capacity breakdown: consumed (sales) / free / critical reserve. */
export function CapacityBar({
  consumed,
  remaining,
  critical,
  criticalRate,
  manualCeiling,
}: CapacityBarProps) {
  const free = Math.max(0, remaining - critical);

  return (
    <div className="flex flex-col gap-2">
      <StackedBar
        segments={[
          { value: consumed, tone: "dark" },
          { value: free, tone: "green" },
          { value: critical, tone: "red" },
        ]}
      />
      <div className="flex flex-col gap-1 text-[10px] text-gray-500">
        <LegendItem
          tone="dark"
          label={`رزرو شده (فروش) — ${formatPrice(consumed)} دقیقه`}
        />
        <LegendItem
          tone="green"
          label={`باقی‌مانده — ${formatPrice(free)} دقیقه`}
        />
        <LegendItem
          tone="red"
          label={`ذخیره احتیاطی — (${Math.round(criticalRate * 100)}٪) ${formatPrice(critical)} دقیقه`}
        />
        {manualCeiling != null && (
          <LegendItem
            tone="gray"
            label={`سقف دستی (۱۰۰٪) — ${formatPrice(manualCeiling)} دقیقه`}
          />
        )}
      </div>
    </div>
  );
}
