import { z } from "zod";

export const productVariationItemSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, "نام مدل الزامی است"),
  color_id: z.number().min(1, "رنگ الزامی است"),
});

export const productFileItemSchema = z.object({
  media_id: z.number().min(1, "فایل را بارگذاری کنید"),
  title: z.string().min(1, "عنوان فایل الزامی است"),
  reupload_on_replacement: z.boolean(),
});

/** Weight unit -> kg factor. */
export const WEIGHT_UNITS = [
  { value: "kg", factor: 1, label: "کیلوگرم (kg)" },
  { value: "g", factor: 0.001, label: "گرم (g)" },
  { value: "ton", factor: 1000, label: "تن (ton)" },
  { value: "lb", factor: 0.45359237, label: "پوند (lb)" },
] as const;

export const productFormSchema = z.object({
  product_type: z.enum(["general", "printed"]),
  name: z.string().min(1, "نام کالا الزامی است"),
  product_sepidar_code: z.string().optional(),
  category_id: z.number().min(1, "دسته‌بندی الزامی است"),
  brand_id: z.number().nullable().optional(),

  // Variations (non-printed only)
  has_variations: z.boolean(),
  variations: z.array(productVariationItemSchema).optional(),

  // Media
  featured_media_id: z.number().min(1, "تصویر اصلی الزامی است"),
  gallery_media_ids: z.array(z.number()).optional(),

  // Description
  short_description: z.string().optional(),

  // Physical (non-printed)
  unit_of_measure_id: z.number().nullable().optional(),
  weight_enabled: z.boolean(),
  weight_value: z.number().nullable().optional(),
  weight_unit: z.string().optional(),
  weight_kg: z.number().nullable().optional(),
  dimensions_enabled: z.boolean(),
  length: z.number().nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),

  // Printed specs
  material: z.string().optional(),
  has_fixed_size: z.boolean(),
  size_type: z.enum(["boxed", "unboxed"]).nullable().optional(),
  box_length: z.number().nullable().optional(),
  box_width: z.number().nullable().optional(),
  box_height: z.number().nullable().optional(),

  // Additional info (both types)
  storage_info: z.string().optional(),
  /** Default (depot) warehouse; null/empty means the main warehouse. */
  warehouse_id: z.number().nullable().optional(),
  has_expiration: z.boolean(),
  expiration_date: z.string().nullable().optional(),
  needs_serial: z.boolean(),
  can_be_branded: z.boolean(),

  // Files (both types)
  has_files: z.boolean(),
  files: z.array(productFileItemSchema).optional(),
}).superRefine((val, ctx) => {
  const isPrinted = val.product_type === "printed";
  const missingNumber = (n?: number | null) =>
    n == null || Number.isNaN(n) || n <= 0;

  if (!val.variations || val.variations.length === 0) {
    ctx.addIssue({
      code: "custom",
      path: ["variations"],
      message: "حداقل یک مدل الزامی است",
    });
  }

  if (!isPrinted) {
    if (!val.unit_of_measure_id) {
      ctx.addIssue({
        code: "custom",
        path: ["unit_of_measure_id"],
        message: "واحد اندازه‌گیری الزامی است",
      });
    }
    if (val.weight_enabled && missingNumber(val.weight_value)) {
      ctx.addIssue({
        code: "custom",
        path: ["weight_value"],
        message: "مقدار وزن الزامی است",
      });
    }
    if (val.dimensions_enabled) {
      if (missingNumber(val.length)) {
        ctx.addIssue({ code: "custom", path: ["length"], message: "طول الزامی است" });
      }
      if (missingNumber(val.width)) {
        ctx.addIssue({ code: "custom", path: ["width"], message: "عرض الزامی است" });
      }
      if (missingNumber(val.height)) {
        ctx.addIssue({ code: "custom", path: ["height"], message: "ارتفاع الزامی است" });
      }
    }
  }

  if (isPrinted) {
    if (!val.material || !val.material.trim()) {
      ctx.addIssue({ code: "custom", path: ["material"], message: "جنس الزامی است" });
    }
    if (val.has_fixed_size) {
      if (!val.size_type) {
        ctx.addIssue({
          code: "custom",
          path: ["size_type"],
          message: "نوع سایز را انتخاب کنید",
        });
      }
      if (val.size_type === "boxed") {
        if (missingNumber(val.box_length)) {
          ctx.addIssue({ code: "custom", path: ["box_length"], message: "طول الزامی است" });
        }
        if (missingNumber(val.box_width)) {
          ctx.addIssue({ code: "custom", path: ["box_width"], message: "عرض الزامی است" });
        }
        if (missingNumber(val.box_height)) {
          ctx.addIssue({ code: "custom", path: ["box_height"], message: "ارتفاع الزامی است" });
        }
      }
      if (val.size_type === "unboxed") {
        if (missingNumber(val.box_length)) {
          ctx.addIssue({ code: "custom", path: ["box_length"], message: "طول الزامی است" });
        }
        if (missingNumber(val.box_width)) {
          ctx.addIssue({ code: "custom", path: ["box_width"], message: "عرض الزامی است" });
        }
      }
    }
  }

  if (val.has_files && (!val.files || val.files.length === 0)) {
    ctx.addIssue({
      code: "custom",
      path: ["files"],
      message: "حداقل یک فایل الزامی است",
    });
  }

  if (val.has_expiration && !val.expiration_date) {
    ctx.addIssue({
      code: "custom",
      path: ["expiration_date"],
      message: "تاریخ انقضا الزامی است",
    });
  }
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

/** Product types supported by the backend enum. */
export const PRODUCT_TYPES = [
  { value: "general", label: "کالای عمومی" },
  { value: "printed", label: "چاپی" },
] as const;

/** Wizard step definitions per product type. */
export const GENERAL_STEPS = [
  "اطلاعات پایه",
  "مشخصات فیزیکی",
  "اطلاعات تکمیلی",
  "مرور و انتشار",
] as const;

export const PRINTED_STEPS = [
  "اطلاعات پایه",
  "مشخصات آیتم چاپی",
  "اطلاعات تکمیلی",
  "مرور و انتشار",
] as const;

export function getSteps(productType: "general" | "printed") {
  return productType === "printed" ? PRINTED_STEPS : GENERAL_STEPS;
}