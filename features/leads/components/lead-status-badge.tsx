import { Badge } from "@/components/ui/badge";
import { LEAD_POOLS, LEAD_STAGES, enumLabel } from "@/lib/enums";

type BadgeTone = "gray" | "blue" | "green" | "amber" | "red" | "indigo";

const STAGE_TONES: Record<string, BadgeTone> = {
  lead: "gray",
  funnel_1_1: "blue",
  funnel_2_1: "blue",
  funnel_2_2: "blue",
  funnel_3_1: "indigo",
  funnel_3_2: "indigo",
  funnel_4: "amber",
  funnel_5: "amber",
  invoiced: "green",
  cold_pool: "blue",
  death_pool: "red",
  cancelled: "red",
};

export function LeadStageBadge({ stage }: { stage?: string | null }) {
  const label = enumLabel(LEAD_STAGES, stage);
  const isFunnel = stage?.startsWith("funnel_") ?? false;
  return (
    <Badge tone={STAGE_TONES[stage ?? ""] ?? "gray"}>
      <span dir={isFunnel ? "ltr" : undefined}>{label}</span>
    </Badge>
  );
}

export function LeadPoolBadge({ pool }: { pool?: string | null }) {
  const tone =
    pool === "cold_pool" ? "blue" : pool === "death_pool" ? "red" : "gray";
  return <Badge tone={tone}>{enumLabel(LEAD_POOLS, pool)}</Badge>;
}
