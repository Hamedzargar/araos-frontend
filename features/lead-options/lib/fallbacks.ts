// features/lead-options/lib/fallbacks.ts
import {
  CONNECTION_TYPES,
  INDUSTRIES,
  INTERACTION_TYPES,
  LEAD_TYPES,
  ORDER_SIZES,
  ORGANIZATIONAL_UNITS,
  PURCHASE_INTENTS,
  SENIORITY_LEVELS,
  type EnumOption,
} from "@/lib/enums";
import type { LeadOptionType } from "../types";

/** Static fallbacks used while the API options are loading. */
export const LEAD_OPTION_FALLBACKS: Record<
  LeadOptionType,
  readonly EnumOption[]
> = {
  industry: INDUSTRIES.filter((option) => option.value !== "other"),
  organizational_unit: ORGANIZATIONAL_UNITS,
  organizational_position: SENIORITY_LEVELS,
  order_size: ORDER_SIZES,
  purchase_intent: PURCHASE_INTENTS,
  lead_type: LEAD_TYPES,
  interaction_type: INTERACTION_TYPES,
  connection_type: CONNECTION_TYPES,
};
