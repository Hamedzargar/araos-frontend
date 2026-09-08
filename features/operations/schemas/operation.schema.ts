// features/operations/schemas/operation.schema.ts
import { z } from "zod";

export const operationFormSchema = z.object({
  name: z.string().min(1, "نام عملیات الزامی است"),
  price: z.number().min(0),
  operation_group_id: z.number().nullable().optional(),
  is_active: z.boolean(),
});

export type OperationFormValues = z.infer<typeof operationFormSchema>;

export const operationGroupFormSchema = z.object({
  name: z.string().min(1, "نام گروه عملیات الزامی است"),
  slug: z.string().optional(),
});

export type OperationGroupFormValues = z.infer<typeof operationGroupFormSchema>;