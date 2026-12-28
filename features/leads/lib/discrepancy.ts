// features/leads/lib/discrepancy.ts

export interface DiscrepancyLeadLike {
  information_discrepancy?: boolean | null;
  information_discrepancy_status?: string | null;
  information_discrepancy_corrected_at?: string | null;
  has_unresolved_discrepancy?: boolean | null;
}

/**
 * sady: لید مغایرت اطلاعات دارد و هنوز تعیین تکلیف نشده است.
 * قفل تا پاسخ «خیر» (حذف تگ) یا «بله + ذخیره اصلاحات» باقی می‌ماند.
 */
export function hasUnresolvedDiscrepancy(
  lead?: DiscrepancyLeadLike | null
): boolean {
  if (!lead) return false;
  if (typeof lead.has_unresolved_discrepancy === "boolean") {
    return lead.has_unresolved_discrepancy;
  }
  if (!lead.information_discrepancy) return false;
  if (lead.information_discrepancy_status === "rejected") return false;
  if (lead.information_discrepancy_status === "confirmed") {
    return !lead.information_discrepancy_corrected_at;
  }
  return true;
}

export function isDiscrepancyConfirmed(
  lead?: DiscrepancyLeadLike | null
): boolean {
  return lead?.information_discrepancy_status === "confirmed";
}
