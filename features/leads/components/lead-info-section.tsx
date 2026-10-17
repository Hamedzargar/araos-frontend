import { Field } from "@/components/ui/field";
import { SectionCard } from "@/components/ui/section-card";
import {
  INDUSTRIES,
  ORGANIZATIONAL_UNITS,
  SENIORITY_LEVELS,
  enumLabel,
} from "@/lib/enums";
import type { Lead } from "../types";

interface LeadInfoSectionProps {
  lead: Lead;
  title?: string;
}

/** Canonical lead summary — shared across every lead detail/workflow screen. */
export function LeadInfoSection({ lead, title = "اطلاعات لید" }: LeadInfoSectionProps) {
  return (
    <SectionCard title={title}>
      <div className="space-y-4">
        <Field label="کد یکتای لید" value={lead.code ?? lead.id} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="نام و نام خانوادگی" value={lead.full_name} />
          <Field label="نام سازمان" value={lead.organization_name} />
          <Field
            label="واحد سازمانی"
            value={enumLabel(ORGANIZATIONAL_UNITS, lead.organizational_unit)}
          />
          <Field
            label="سمت سازمانی"
            value={enumLabel(SENIORITY_LEVELS, lead.organizational_position)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="شماره تماس" value={lead.phone} />
          <Field label="ایمیل" value={lead.email} />
          <Field label="کانال ورودی" value={lead.input_source?.name} />
          <Field
            label="حوزه کاری سازمان"
            value={
              lead.organization_work_area ?? enumLabel(INDUSTRIES, lead.industry)
            }
          />
        </div>
      </div>
    </SectionCard>
  );
}
