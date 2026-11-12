// lib/conversion-progress.ts
/**
 * Shared color for the pre-invoice → invoice payment progress:
 *   < threshold  → red
 *   >= threshold → yellow
 *   paid in full → green
 */
export function conversionProgressColor(
  paidPercent: number,
  thresholdPercent = 70
): string {
  if (paidPercent >= 100) return "bg-green-600";
  if (paidPercent >= thresholdPercent) return "bg-yellow-500";
  return "bg-red-600";
}
