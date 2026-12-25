// features/bundles/schemas/bundle.schema.ts
import { z } from "zod";

const requiredNumber = (message: string, min = 1) =>
  z.number({ message }).min(min, message);

export const bomAlternativeSchema = z.object({
  product_id: z.number().min(1, "کالای جایگزین را انتخاب کنید"),
  product: z
    .object({
      id: z.number(),
      name: z.string(),
      product_type: z.string().nullable().optional(),
      unit_of_measure: z
        .object({ id: z.number(), name: z.string(), symbol: z.string().optional() })
        .nullable()
        .optional(),
      is_brandable: z.boolean().optional(),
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
  product_id: z.number().min(1, "کالا را انتخاب کنید"),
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
  level_one: requiredNumber("سطح ۱ الزامی است"),
  level_two: requiredNumber("سطح ۲ الزامی است"),
  level_three: requiredNumber("سطح ۳ الزامی است"),
});

export const bundleBrandingSchema = z.object({
  id: z.number().optional(),
  product_id: z.number().min(1, "نوع برندینگ را انتخاب کنید"),
  product: bomAlternativeSchema.shape.product,
  width: requiredNumber("طول الزامی است"),
  height: requiredNumber("عرض الزامی است"),
  mockup_media_id: requiredNumber("تصویر موکاپ الزامی است"),
  mockup_url: z.string().nullable().optional(),
  description: z.string().optional(),
});

export const bundleFormSchema = z.object({
  // اطلاعات پایه
  name: z.string().min(1, "نام محصول الزامی است"),
  slug: z.string().optional(),
  bundle_category_id: requiredNumber("دسته‌بندی الزامی است"),
  bundle_tag_ids: z.array(z.number()).min(1, "حداقل یک برچسب الزامی است"),
  // sady: نشان‌ها (badges) محصول مثل برچسب‌ها
  bundle_badge_ids: z.array(z.number()).optional(),
  bundle_type: z.enum(["odm", "oem"]),
  minimum_order_quantity: requiredNumber("حداقل مقدار سفارش الزامی است"),
  featured_media_id: requiredNumber("تصویر اصلی الزامی است"),
  gallery_media_ids: z.array(z.number()).optional(),
  site_description: z.string().min(1, "توضیحات سایت الزامی است"),
  sale_description: z.string().min(1, "توضیحات فروش الزامی است"),

  // ساختار پیکربندی BOM
  moq: moqLevelsSchema,
  bom: z.array(bomItemSchema).min(1, "حداقل یک کالا در BOM الزامی است"),

  // بریف محصول
  brief_gallery_media_ids: z.array(z.number()).min(1, "حداقل یک تصویر بریف الزامی است"),
  brief_description: z.string().min(1, "توضیحات بریف الزامی است"),

  // برندینگ
  brandings: z.array(bundleBrandingSchema).optional(),

  // کتابخانه
  is_active: z.boolean(),
  is_archived: z.boolean(),
}).superRefine((val, ctx) => {
  // سطح ۲ و سطح ۳ نمیتوانند کمتر از حداقل مقدار سفارش (MOQ) باشند.
  // فقط برای OEM — در ODM این سطوح نمایش داده نمیشوند.
  if (val.bundle_type === "oem") {
    if (val.moq.level_two < val.minimum_order_quantity) {
      ctx.addIssue({
        code: "custom",
        path: ["moq", "level_two"],
        message: "سطح ۲ نمیتواند کمتر از حداقل مقدار سفارش باشد",
      });
    }
    if (val.moq.level_three < val.minimum_order_quantity) {
      ctx.addIssue({
        code: "custom",
        path: ["moq", "level_three"],
        message: "سطح ۳ نمیتواند کمتر از حداقل مقدار سفارش باشد",
      });
    }
  }

  const flattenBom = (
    items: BundleFormValues["bom"]
  ): BundleFormValues["bom"] =>
    items.flatMap((item) => [
      item,
      ...flattenBom((item.children ?? []) as BundleFormValues["bom"]),
    ]);
  const allBom = flattenBom(val.bom);

  if (
    val.bundle_type === "odm" &&
    allBom.some((item) => item.is_changeable || item.change_type)
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["bom"],
      message: "محصول ODM نمی‌تواند جایگزین یا طراحی اختصاصی داشته باشد",
    });
  }

  allBom.forEach((item) => {
    const alternatives = item.alternatives ?? [];
    if (item.change_type !== "alternative" && alternatives.length > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["bom"],
        message: "کالای جایگزین فقط برای نوع تغییر «کالای جایگزین» مجاز است",
      });
    }
    if (item.change_type === "alternative" && alternatives.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["bom"],
        message: "حداقل یک کالای جایگزین برای هر جزء با نوع «کالای جایگزین» الزامی است",
      });
    }
  });

  const bomProductIds = new Set(allBom.map((item) => item.product_id));
  const brandingProductIds = new Set(
    (val.brandings ?? []).map((branding) => branding.product_id)
  );
  const overlap = [...bomProductIds].filter((id) =>
    brandingProductIds.has(id)
  );
  if (overlap.length > 0) {
    ctx.addIssue({
      code: "custom",
      path: ["brandings"],
      message: "کالاهای BOM و برندینگ نباید مشترک باشند",
    });
  }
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