// features/crm-settings/schemas/crm-settings.schema.ts
import { z } from "zod";

export const slaStageSchema = z.object({
  deadline_hours: z
    .number({ message: "مهلت الزامی است" })
    .min(1, "مهلت باید حداقل ۱ ساعت باشد"),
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
