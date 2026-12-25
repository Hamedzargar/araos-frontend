// features/settings/lib/marketing-dropdowns.ts
import type { MarketingDropdownsValue } from "../types";

/**
 * Returns the dropdown types that are scored + allow other but have no
 * `other_score` (required by `PUT /admin/settings/marketing`).
 */
export function missingOtherScoreTypes(value: unknown): string[] {
  if (!value || typeof value !== "object") return [];
  return Object.entries(value as MarketingDropdownsValue)
    .filter(
      ([, config]) =>
        config?.scored &&
        config?.allows_other &&
        config?.other_score == null
    )
    .map(([type]) => type);
}
