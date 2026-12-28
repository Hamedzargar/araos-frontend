// features/suppliers/schemas/supplier.schema.ts
import { z } from "zod";

export const supplierConnectedGoodsSchema = z.object({
  id: z.number().min(1, "کالا نامعتبر است"),
  name: z.string().min(1, "نام کالا الزامی است"),
  code: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  has_supplier: z.boolean().nullable().optional(),
  detach_reason: z.string().nullable().optional(),
  detach_notes: z.string().nullable().optional(),
});

export const supplierDocumentSchema = z.object({
  kind: z.enum(["official_newspaper", "vat_cert", "contract"]),
  media_id: z.number().min(1, "فایل را بارگذاری کنید").nullable().optional(),
  url: z.string().nullable().optional(),
  file_name: z.string().nullable().optional(),
});

export const supplierPhoneSchema = z.object({
  id: z.number().optional(),
  type: z.enum(["phone", "fixed"]),
  number: z.string(),
  extension: z.string().nullable().optional(),
  label: z.string().nullable().optional(),
  is_default: z.boolean(),
});

export const supplierBankAccountSchema = z.object({
  id: z.number().optional(),
  bank_name: z.string(),
  account_holder: z.string(),
  account_number: z.string(),
  card_number: z.string(),
  sheba_number: z.string(),
  is_default: z.boolean(),
});

const BANK_FIELDS = [
  "bank_name",
  "account_holder",
  "account_number",
  "card_number",
  "sheba_number",
] as const;

export type SupplierFormMode = "create" | "edit" | "complete";

const supplierFormBaseSchema = z.object({
  nature: z.enum(["legal", "natural"]),

  legal_name: z.string(),
  national_id: z.string(),
  economic_code: z.string(),
  supplier_name: z.string(),
  national_code: z.string(),
  supplier_sepidar_code: z.string().max(255, "حداکثر ۲۵۵ کاراکتر"),

  contact_name: z.string(),
  contact_mobile: z.string(),
  head_office_address: z.string(),
  warehouse_address: z.string(),
  landline: z.string(),

  financial_manager_name: z.string(),
  financial_manager_mobile: z.string(),

  category_ids: z.array(z.number()),
  work_area_ids: z.array(z.number()),

  is_printed_only: z.boolean(),
  assigned_admin_id: z.number().nullable(),

  bank_accounts: z.array(supplierBankAccountSchema),

  // Profile optional fields (full edit)
  email: z.string(),
  registration_number: z.string(),
  documents: z.array(supplierDocumentSchema),
  is_active: z.boolean(),
  phones: z.array(supplierPhoneSchema),
});

function buildSupplierFormSchema(mode: SupplierFormMode) {
  return supplierFormBaseSchema.superRefine((val, ctx) => {
    const require = (field: keyof SupplierFormValues, message: string) => {
      if (!String(val[field] ?? "").trim()) {
        ctx.addIssue({ code: "custom", path: [field], message });
      }
    };

    if (val.nature === "legal") {
      require("legal_name", "نام تامین‌کننده (حقوقی) الزامی است");
    } else {
      require("supplier_name", "نام تامین‌کننده (حقیقی) الزامی است");
    }

    require("contact_name", "نام و نام خانوادگی رابط الزامی است");
    require("head_office_address", "آدرس مرکزی شرکت الزامی است");

    const hasPhone = val.phones.some((phone) => phone.number.trim() !== "");
    if (!hasPhone && !val.contact_mobile.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["contact_mobile"],
        message: "شماره همراه رابط الزامی است",
      });
    }

    if (val.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.email.trim())) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "فرمت ایمیل نامعتبر است",
      });
    }

    val.phones.forEach((phone, index) => {
      if (!phone.number.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["phones", index, "number"],
          message: "شماره تماس الزامی است",
        });
      }
    });
    if (val.phones.length > 0 && !val.phones.some((phone) => phone.is_default)) {
      ctx.addIssue({
        code: "custom",
        path: ["phones"],
        message: "یک شماره باید پیش‌فرض باشد",
      });
    }

    val.bank_accounts.forEach((account, index) => {
      const touched = BANK_FIELDS.some((field) => account[field].trim() !== "");
      if (!touched) return;
      BANK_FIELDS.forEach((field) => {
        if (!account[field].trim()) {
          ctx.addIssue({
            code: "custom",
            path: ["bank_accounts", index, field],
            message: "این فیلد الزامی است",
          });
        }
      });
    });

    // Profile-completion form: every completion field is required so the
    // backend derives `is_profile_completed = true` (docs/flows/11-suppliers.md).
    if (mode === "complete") {
      if (val.nature === "legal") {
        require("national_id", "شناسه ملی الزامی است");
      } else {
        require("national_code", "کد ملی الزامی است");
      }
      require("supplier_sepidar_code", "کد سپیدار الزامی است");
      require("economic_code", "کد اقتصادی الزامی است");
      require("landline", "تلفن ثابت الزامی است");
      require("warehouse_address", "آدرس انبار یا کارگاه الزامی است");
      require("financial_manager_name", "نام مسئول حسابداری الزامی است");
      require("financial_manager_mobile", "شماره مسئول حسابداری الزامی است");

      if (val.category_ids.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["category_ids"],
          message: "حداقل یک دسته‌بندی انتخاب کنید",
        });
      }
      if (val.work_area_ids.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["work_area_ids"],
          message: "حداقل یک حوزه کاری انتخاب کنید",
        });
      }
      const hasCompleteBankAccount = val.bank_accounts.some((account) =>
        BANK_FIELDS.every((field) => account[field].trim() !== "")
      );
      if (!hasCompleteBankAccount) {
        ctx.addIssue({
          code: "custom",
          path: ["bank_accounts"],
          message: "حداقل یک حساب بانکی کامل وارد کنید",
        });
      }
    }
  });
}

export const supplierFormSchema = buildSupplierFormSchema("edit");
export const createSupplierFormSchema = buildSupplierFormSchema;

export type SupplierFormValues = z.infer<typeof supplierFormSchema>;

export const SUPPLIER_NATURE_OPTIONS = [
  { value: "legal", label: "حقوقی (شرکت ثبت‌شده)" },
  { value: "natural", label: "حقیقی (کارگاه‌های کوچک / هنرمندان مستقل)" },
] as const;

export const SUPPLIER_PHONE_TYPE_OPTIONS = [
  { value: "phone", label: "همراه" },
  { value: "fixed", label: "ثابت" },
] as const;

export const DOCUMENT_KIND_LABELS: Record<string, string> = {
  official_newspaper: "آخرین روزنامه رسمی",
  vat_cert: "گواهی ارزش افزوده",
  contract: "قرارداد با تفاهم‌نامه همکاری فیمابین",
};

export const DETACH_REASON_OPTIONS = [
  { value: "out_of_scope", label: "خارج از حوزه کاری تأمین‌کننده" },
  { value: "quality_issues", label: "مشکلات کیفی" },
  { value: "pricing", label: "عدم توجیه قیمتی" },
  { value: "supply_stop", label: "توقف تأمین توسط تأمین‌کننده" },
  { value: "other", label: "سایر" },
] as const;

/** Persian labels for supplier fields, used to render approval-step slices. */
export const SUPPLIER_FIELD_LABELS: Record<string, string> = {
  nature: "ماهیت تامین‌کننده",
  name: "نام",
  legal_name: "نام تامین‌کننده (حقوقی)",
  supplier_name: "نام تامین‌کننده (حقیقی)",
  supplier_sepidar_code: "کد سپیدار",
  registration_number: "شماره ثبت",
  national_id: "شناسه ملی",
  national_code: "کد ملی",
  economic_code: "کد اقتصادی",
  email: "ایمیل",
  contact_name: "نام و نام خانوادگی رابط",
  contact_mobile: "شماره همراه رابط",
  head_office_address: "آدرس مرکزی شرکت",
  warehouse_address: "آدرس انبار یا کارگاه",
  landline: "تلفن ثابت",
  assigned_admin_id: "کارشناس تامین",
  assigned_admin: "کارشناس تامین",
  is_printed_only: "فقط چاپی",
  financial_manager_name: "نام مسئول حسابداری",
  financial_manager_mobile: "شماره مسئول حسابداری",
  categories: "دسته‌بندی",
  work_areas: "حوزه کاری",
  phones: "شماره‌های تماس",
  bank_accounts: "حساب‌های بانکی",
  is_active: "فعال",
  status: "وضعیت تأمین‌کننده",
  is_profile_completed: "تکمیل پروفایل",
};
