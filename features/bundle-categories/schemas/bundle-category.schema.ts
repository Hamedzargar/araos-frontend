// features/bundle-categories/schemas/bundle-category.schema.ts
import { z } from "zod";

export const bundleCategoryFormSchema = z.object({
  name: z.string().min(1, "نام دسته‌بندی الزامی است"),
  slug: z.string().optional(),
  parent_id: z.number().nullable().optional(),
});

export type BundleCategoryFormValues = z.infer<typeof bundleCategoryFormSchema>;