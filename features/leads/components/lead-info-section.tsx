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
}

/** Canonical lead summary — shared across every lead detail/workflow screen. */
export function LeadInfoSection({ lead, title = "اطلاعات لید" }: LeadInfoSectionProps) {
  return (
    <SectionCard title={title}>
      <div className="space-y-4">
        <Field label="کد لید" value={lead.lead_code ?? "—"} />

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
