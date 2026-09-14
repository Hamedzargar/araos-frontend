import { z } from "zod";

export const productSupplierItemSchema = z.object({
  id: z.number().min(1, "تأمین‌کننده را انتخاب کنید"),
  is_primary: z.boolean(),
  inquiries_enabled: z.boolean(),
  supplier_sku: z.string().optional(),
});

export const productVariationItemSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, "نام مدل الزامی است"),
  color: z.string().min(1, "رنگ الزامی است"),
});

export const productFileItemSchema = z.object({
  media_id: z.number().min(1, "فایل را بارگذاری کنید"),
  title: z.string().min(1, "عنوان فایل الزامی است"),
  reupload_on_replacement: z.boolean(),
});

/** Hardcoded color palette for variation rows (frontend-only for now). */
export const PRODUCT_COLOR_OPTIONS = [
  { value: "#ef4444", label: "قرمز" },
  { value: "#3b82f6", label: "آبی" },
  { value: "#22c55e", label: "سبز" },
  { value: "#eab308", label: "زرد" },
  { value: "#8b5cf6", label: "بنفش" },
  { value: "#f97316", label: "نارنجی" },
  { value: "#ec4899", label: "صورتی" },
  { value: "#000000", label: "مشکی" },
  { value: "#ffffff", label: "سفید" },
  { value: "#64748b", label: "خاکستری" },
];

/** Weight unit -> kg factor. */
export const WEIGHT_UNITS = [
  { value: "kg", factor: 1, label: "کیلوگرم (kg)" },
  { value: "g", factor: 0.001, label: "گرم (g)" },
  { value: "ton", factor: 1000, label: "تن (ton)" },
  { value: "lb", factor: 0.45359237, label: "پوند (lb)" },
] as const;

export const productFormSchema = z.object({
  product_type: z.enum(["general", "printed"]),
  name: z.string().min(1, "نام محصول الزامی است"),
  slug: z.string().optional(),
  category_id: z.number().min(1, "دسته‌بندی الزامی است"),
  brand_id: z.number().nullable().optional(),

  // Variations (non-printed only)
  has_variations: z.boolean(),
  variations: z.array(productVariationItemSchema).optional(),

  // Suppliers
  suppliers_enabled: z.boolean(),
  suppliers: z.array(productSupplierItemSchema).optional(),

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
  material_uom_id: z.number().nullable().optional(),
  has_fixed_size: z.boolean(),
  size_type: z.enum(["boxed", "unboxed"]).nullable().optional(),
  box_length: z.number().nullable().optional(),
  box_width: z.number().nullable().optional(),
  box_height: z.number().nullable().optional(),

  // Additional info (both types)
  storage_info: z.string().optional(),
  has_expiration: z.boolean(),
  needs_serial: z.boolean(),
  can_be_branded: z.boolean(),

  // Files (both types)
  has_files: z.boolean(),
  files: z.array(productFileItemSchema).optional(),

  // Backend bookkeeping
  is_active: z.boolean(),
  is_customizable: z.boolean(),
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
    if (!val.material_uom_id) {
      ctx.addIssue({
        code: "custom",
        path: ["material_uom_id"],
        message: "واحد جنس الزامی است",
      });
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
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

/** Product types supported by the backend enum. */
export const PRODUCT_TYPES = [
  { value: "general", label: "غیر چاپی" },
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