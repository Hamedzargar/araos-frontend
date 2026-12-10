import { LeadPoolSection } from "@/features/leads/components/lead-pool-section";

export default function PoolLeadPage() {
  return (
    <LeadPoolSection
      title="Pool Lead"
      description="لیدهای متوقف‌شده در استخر — قابل بازگردانی به قیف فروش"
      stage="funnel_1_1"
      statsKey="pool"
      stats={[
        { key: "total", label: "کل لیدهای استخر" },
        { key: "negotiation", label: "در مذاکره", tone: "blue" },
        { key: "revivable", label: "قابل بازگردانی", tone: "green" },
      ]}
    />
  );
}
