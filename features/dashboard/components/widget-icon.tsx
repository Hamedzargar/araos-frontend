// features/dashboard/components/widget-icon.tsx
import { createElement } from "react";
import { getWidgetIcon } from "../lib/widget-registry";

/** Renders the registry icon for a widget key without creating a component during render. */
export function WidgetIcon({
  widgetKey,
  className,
}: {
  widgetKey: string;
  className?: string;
}) {
  return createElement(getWidgetIcon(widgetKey), { className });
}