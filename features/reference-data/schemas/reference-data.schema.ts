// features/reference-data/schemas/reference-data.schema.ts
import { z } from "zod";

export const nameOnlySchema = z.object({
  name: z.string().min(1, "نام الزامی است"),
});

export const brandSchema = z.object({
  name: z.string().min(1, "نام برند الزامی است"),
  parent_id: z.number().nullable().optional(),
});

export const supplierSchema = z.object({
  name: z.string().min(1, "نام تأمین‌کننده الزامی است"),
  legal_name: z.string().optional(),
  email: z.string().email("فرمت ایمیل نامعتبر است").optional().or(z.literal("")),
  phone: z.string().optional(),
  is_active: z.boolean().optional(),
});

export const unitOfMeasureSchema = nameOnlySchema;

export const productTagSchema = nameOnlySchema;
export const bundleTagSchema = nameOnlySchema;
export const productBadgeSchema = nameOnlySchema;
export const bundleBadgeSchema = nameOnlySchema;
export const workAreaSchema = nameOnlySchema;

export type NameOnlyFormValues = z.infer<typeof nameOnlySchema>;
export type BrandFormValues = z.infer<typeof brandSchema>;
export type SupplierFormValues = z.infer<typeof supplierSchema>;
export type UnitOfMeasureFormValues = z.infer<typeof unitOfMeasureSchema>;
export type ProductTagFormValues = NameOnlyFormValues;
export type BundleTagFormValues = NameOnlyFormValues;
export type ProductBadgeFormValues = NameOnlyFormValues;
export type BundleBadgeFormValues = NameOnlyFormValues;
export type WorkAreaFormValues = NameOnlyFormValues;