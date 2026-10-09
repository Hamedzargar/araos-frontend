// features/operation-bundles/schemas/operation-bundle.schema.ts
import { z } from "zod";

/**
 * Operation form for a bundle. `assemble_time` and `extra_fees` are required
 * for the backend to mark the bundle `completed`; `operation_description` is
 * free text and does not affect status.
 */
export const operationBundleSchema = z.object({
  assemble_time: z
    .string()
    .min(1, "زمان اسمبل الزامی است")
    .refine((value) => Number(value) >= 0, "زمان اسمبل باید عددی مثبت باشد"),
  extra_fees: z
    .string()
    .min(1, "هزینه خدمات الزامی است")
    .refine(
      (value) => Number(value) >= 0 && Number(value) <= 100,
      "درصد باید بین ۰ تا ۱۰۰ باشد"
    ),
  operation_description: z.string(),
});

export type OperationBundleFormValues = z.infer<typeof operationBundleSchema>;
