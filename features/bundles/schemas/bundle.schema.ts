// features/bundles/schemas/bundle.schema.ts
import { z } from "zod";

export const bomAlternativeSchema = z.object({
  product_id: z.number().min(1, "محصول جایگزین را انتخاب کنید"),
  product: z
    .object({
      id: z.number(),
      name: z.string(),
      product_type: z.string().nullable().optional(),
      unit_of_measure: z
        .object({ id: z.number(), name: z.string(), symbol: z.string().optional() })
        .nullable()
        .optional(),
      can_be_branded: z.boolean().optional(),
      is_customizable: z.boolean().optional(),
      featured_image: z.string().nullable().optional(),
      featured_image_id: z.number().nullable().optional(),
    })
    .nullable()
    .optional(),
  quantity: z.number().min(0.01, "تعداد الزامی است"),
  uom: z.string().nullable().optional(),
});

export const bomItemSchema = z.object({
  id: z.number().optional(),
  product_id: z.number().min(1, "محصول را انتخاب کنید"),
  product: bomAlternativeSchema.shape.product,
  parent_id: z.number().nullable(),
  quantity: z.number().min(0.01, "تعداد الزامی است"),
  uom: z.string().nullable().optional(),
  check_mode: z.enum(["normal", "mandatory"]),
  is_changeable: z.boolean(),
  change_type: z.enum(["alternative", "custom_design"]).nullable().optional(),
  alternatives: z.array(bomAlternativeSchema).optional(),
  children: z.array(z.any()).optional(),
});

export const moqLevelsSchema = z.object({
  level_one: z.number().min(1, "سطح ۱ الزامی است"),
  level_two: z.number().min(1, "سطح ۲ الزامی است"),
  level_three: z.number().min(1, "سطح ۳ الزامی است"),
});

export const bundleBrandingSchema = z.object({
  id: z.number().optional(),
  product_id: z.number().min(1, "نوع برندینگ را انتخاب کنید"),
  product: bomAlternativeSchema.shape.product,
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
  mockup_media_id: z.number().nullable().optional(),
  mockup_url: z.string().nullable().optional(),
  description: z.string().optional(),
});

export const bundleFormSchema = z.object({
  // اطلاعات پایه
  name: z.string().min(1, "نام باندل الزامی است"),
  slug: z.string().optional(),
  category_id: z.number().nullable().optional(),
  bundle_tag_ids: z.array(z.number()).optional(),
  bundle_type: z.enum(["odm", "oem"]),
  minimum_order_quantity: z.number().nullable().optional(),
  featured_media_id: z.number().nullable().optional(),
  gallery_media_ids: z.array(z.number()).optional(),
  site_description: z.string().optional(),
  sale_description: z.string().optional(),

  // ساختار پیکربندی BOM
  moq: moqLevelsSchema,
  bom: z.array(bomItemSchema).optional(),

  // بریف محصول
  brief_gallery_media_ids: z.array(z.number()).optional(),
  brief_description: z.string().optional(),

  // برندینگ
  brandings: z.array(bundleBrandingSchema).optional(),

  // کتابخانه
  is_active: z.boolean(),
  is_archived: z.boolean(),
});

export type BundleFormValues = z.infer<typeof bundleFormSchema>;

export const BUNDLE_STEPS = [
  "اطلاعات پایه",
  "ساختار پیکربندی BOM",
  "بریف محصول",
  "برندینگ",
  "اطلاعات تکمیلی",
  "مرور و انتشار",
] as const;