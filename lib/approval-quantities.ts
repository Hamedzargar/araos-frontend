export type ApprovalField = "accepted" | "missing" | "damaged";
export type ApprovalState = Record<ApprovalField, string>;

/** Prefilled state: everything accepted, nothing missing or damaged. */
export function createApprovalState(total: number): ApprovalState {
  return {
    accepted: String(Math.max(0, Math.floor(total))),
    missing: "0",
    damaged: "0",
  };
}

export function toQuantity(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Keeps `accepted + missing + damaged` equal to the required quantity:
 * - editing accepted adjusts missing (damaged stays fixed)
 * - editing missing or damaged adjusts accepted (the other stays fixed)
 */
export function syncApproval(
  current: ApprovalState,
  required: number,
  field: ApprovalField,
  rawValue: string
): ApprovalState {
  const total = Math.max(0, Math.floor(required));
  const next = { ...current, [field]: rawValue };
  const accepted = toQuantity(next.accepted);
  const missing = toQuantity(next.missing);
  const damaged = toQuantity(next.damaged);

  if (field === "accepted") {
    const acceptedClamped = clamp(accepted, 0, Math.max(0, total - damaged));
    return {
      accepted: rawValue === "" ? "" : String(acceptedClamped),
      missing: String(Math.max(0, total - acceptedClamped - damaged)),
      damaged: next.damaged,
    };
  }

  if (field === "missing") {
    const missingClamped = clamp(missing, 0, Math.max(0, total - damaged));
    return {
      accepted: String(Math.max(0, total - missingClamped - damaged)),
      missing: rawValue === "" ? "" : String(missingClamped),
      damaged: next.damaged,
    };
  }

  const damagedClamped = clamp(damaged, 0, Math.max(0, total - missing));
  return {
    accepted: String(Math.max(0, total - damagedClamped - missing)),
    missing: next.missing,
    damaged: rawValue === "" ? "" : String(damagedClamped),
  };
}
