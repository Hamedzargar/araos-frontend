// features/production-slots/schemas/production-slot.schema.ts
import { z } from "zod";

export const headcountSchema = z
  .number({ message: "تعداد نیرو الزامی است" })
  .int("تعداد نیرو باید عدد صحیح باشد")
  .min(1, "تعداد نیرو باید حداقل ۱ باشد");

export const productionSlotStatusSchema = z.enum(["open", "locked", "closed"]);

export const openShiftSchema = z.object({
  date: z.string().min(1, "تاریخ الزامی است"),
  shift: z.number().int().min(1).max(3),
  headcount: headcountSchema,
  status: productionSlotStatusSchema.optional(),
});

export const updateShiftSchema = z.object({
  headcount: headcountSchema.optional(),
  status: productionSlotStatusSchema.optional(),
});

export type OpenShiftFormValues = z.infer<typeof openShiftSchema>;
export type UpdateShiftFormValues = z.infer<typeof updateShiftSchema>;
