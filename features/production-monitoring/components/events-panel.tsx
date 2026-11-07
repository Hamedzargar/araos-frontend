// features/production-monitoring/components/events-panel.tsx
import { AlertCircle, MinusCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { MonitoringEvent } from "../types";

const EVENT_ICONS = {
  stop: AlertCircle,
  scrap_request: MinusCircle,
} as const;

interface EventsPanelProps {
  events: MonitoringEvent[];
}

export function EventsPanel({ events }: EventsPanelProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5">
      <h3 className="border-b border-gray-100 pb-3 text-right text-sm font-bold text-gray-900">
        رویدادهای ثبت‌شده
      </h3>

      <div className="flex flex-col gap-3 text-right">
        <p className="text-[11px] font-medium text-gray-500">
          توقف‌ها و درخواست‌های ضایعات
        </p>

        {events.length === 0 ? (
          <p className="py-6 text-center text-xs text-gray-400">
            رویدادی ثبت نشده است.
          </p>
        ) : (
          events.map((event) => {
            const Icon = EVENT_ICONS[event.type] ?? AlertCircle;
            return (
              <div
                key={event.id}
                className="flex items-start gap-2 border-r-2 border-gray-300 pr-2"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                <div className="text-[11px] leading-relaxed text-gray-700">
                  <span className="font-medium">
                    {event.type_label || event.type}
                  </span>
                  {event.type === "stop" && event.reason
                    ? `: ${event.reason}`
                    : null}
                  {event.type === "scrap_request" && event.quantity != null
                    ? ` — ${formatPrice(event.quantity)} عدد${
                        event.product?.name ? ` (${event.product.name})` : ""
                      }`
                    : null}
                  <span className="mt-0.5 block text-[10px] text-gray-400">
                    {event.occurred_at}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
