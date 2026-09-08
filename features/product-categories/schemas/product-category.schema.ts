// features/product-categories/schemas/product-category.schema.ts
import { z } from "zod";

export const productCategoryFormSchema = z.object({
  name: z.string().min(1, "نام دسته‌بندی الزامی است"),
  slug: z.string().optional(),
  parent_id: z.number().nullable().optional(),
});

export type ProductCategoryFormValues = z.infer<typeof productCategoryFormSchema>;
