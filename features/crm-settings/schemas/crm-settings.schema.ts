// features/crm-settings/schemas/crm-settings.schema.ts
import { z } from "zod";

/** True when `value` has at most 4 decimal places (tolerates float noise). */
function hasAtMost4Decimals(value: number): boolean {
  return Math.abs(value * 10000 - Math.round(value * 10000)) < 1e-6;
}

export const slaStageSchema = z.object({
  deadline_hours: z
    .number({ message: "مهلت الزامی است" })
    .positive("مهلت باید بزرگ‌تر از ۰ باشد")
    .refine(hasAtMost4Decimals, "حداکثر ۴ رقم اعشار مجاز است"),
});

export const qualificationQuestionSchema = z.object({
  question: z.string().min(1, "متن پرسش الزامی است"),
  description: z.string().optional(),
  is_active: z.boolean(),
});

export type SlaStageFormValues = z.infer<typeof slaStageSchema>;
export type QualificationQuestionFormValues = z.infer<
  typeof qualificationQuestionSchema
>;
