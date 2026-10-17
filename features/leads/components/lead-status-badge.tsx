import { Badge } from "@/components/ui/badge";
import { LEAD_POOLS, LEAD_STAGES, enumLabel } from "@/lib/enums";

export function LeadStageBadge({ stage }: { stage?: string | null }) {
  return <Badge tone="blue">{enumLabel(LEAD_STAGES, stage)}</Badge>;
}

export function LeadPoolBadge({ pool }: { pool?: string | null }) {
  const tone =
    pool === "cold_pool" ? "blue" : pool === "death_pool" ? "red" : "gray";
  return <Badge tone={tone}>{enumLabel(LEAD_POOLS, pool)}</Badge>;
}
