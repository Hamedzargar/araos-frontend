import { Badge } from "@/components/ui/badge";
import { Field } from "@/components/ui/field";
import { SectionCard } from "@/components/ui/section-card";
import { sanitizeEmail } from "@/lib/utils";
import {
  CONNECTION_TYPES,
  INDUSTRIES,
  INTERACTION_TYPES,
  LEAD_TYPES,
  ORGANIZATIONAL_UNITS,
  SENIORITY_LEVELS,
  enumLabel,
} from "@/lib/enums";
import type { Lead } from "../types";

interface LeadInfoSectionProps {
  lead: Lead;
  title?: string;
  /** Show the lead score + level badge (Funnel stages). Hidden elsewhere. */
  showScore?: boolean;
}

const LEVEL_TONES: Record<string, "blue" | "amber" | "gray"> = {
  diamond: "blue",
  golden: "amber",
  silver: "gray",
  stone: "gray",
};

/** Canonical lead summary — shared across every lead detail/workflow screen. */
export function LeadInfoSection({
  lead,
  title = "اطلاعات لید",
  showScore = false,
}: LeadInfoSectionProps) {
  const levelLabel = lead.level_label ?? lead.level;
  const levelTone = LEVEL_TONES[lead.level ?? ""] ?? "gray";

  return (
    <SectionCard>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {showScore && (
            <div className="flex items-center gap-3 rounded-xl border border-main-200 bg-gradient-to-l from-main-50 via-white to-white px-4 py-2 shadow-sm">
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-gray-500">امتیاز لید</span>
                <span className="text-xl font-bold leading-none text-main-700">
                  {lead.score ?? 0}
                </span>
              </div>
              {levelLabel && <Badge tone={levelTone}>{levelLabel}</Badge>}
            </div>
          )}
        </div>

        <Field label="شناسه لید" value={lead.id} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="نام و نام خانوادگی" value={lead.full_name} />
          <Field label="نام سازمان" value={lead.organization_name} />
          <Field
            label="واحد سازمانی"
            value={
              lead.organizational_unit_label ??
              enumLabel(ORGANIZATIONAL_UNITS, lead.organizational_unit)
            }
          />
          <Field
            label="سمت سازمانی"
            value={
              lead.organizational_position_label ??
              enumLabel(SENIORITY_LEVELS, lead.organizational_position)
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="شماره تماس" value={lead.phone} />
          <Field label="ایمیل" value={sanitizeEmail(lead.email)} />
          <Field label="کانال ورودی" value={lead.input_source?.name} />
          <Field
            label="حوزه کاری سازمان"
            value={lead.industry_label ?? enumLabel(INDUSTRIES, lead.industry)}
          />
          {lead.other_values?.industry && (
            <Field label="سایر صنعت" value={lead.other_values.industry} />
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field
            label="نوع لید"
            value={lead.lead_type_label ?? enumLabel(LEAD_TYPES, lead.lead_type)}
          />
          <Field
            label="نوع تعامل"
            value={
              lead.interaction_type_label ??
              enumLabel(INTERACTION_TYPES, lead.interaction_type)
            }
          />
          <Field
            label="نوع ارتباط"
            value={
              lead.connection_type_label ??
              enumLabel(CONNECTION_TYPES, lead.connection_type)
            }
          />
          <Field label="دسته درخواست" value={lead.request_category?.name} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="عنوان درخواست" value={lead.request_title} />
          <Field label="نام معرف" value={lead.referrer_name} />
          <Field label="تلفن معرف" value={lead.referrer_phone} />
          <Field label="کانال دیگر" value={lead.other_channel_name} />
        </div>
      </div>
    </SectionCard>
  );
}
