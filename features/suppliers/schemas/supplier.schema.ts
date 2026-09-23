// features/suppliers/schemas/supplier.schema.ts
import { z } from "zod";

export const supplierWorkAreaSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, "عنوان حوزه الزامی است"),
  description: z.string().nullable().optional(),
  main_areas: z.array(z.string()),
  sub_areas: z.array(z.string()),
});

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

export const supplierFormSchema = z
  .object({
    nature: z.enum(["legal", "natural"]),
    request_type: z.enum(["registration"]).optional(),

    company_name: z.string(),
    registration_number: z.string(),
    national_id: z.string(),
    economic_code: z.string(),
    supplier_name: z.string(),
    national_code: z.string(),

    head_office_address: z.string(),
    warehouse_address: z.string(),
    landline: z.string(),
    mobile: z.string(),
    second_landline: z.string(),
    manager_name: z.string(),
    manager_mobile: z.string(),
    sales_contact_name: z.string(),
    sales_contact_mobile: z.string(),
    supplier_marketer_id: z.number().nullable(),

    financial_manager_name: z.string(),
    financial_manager_mobile: z.string(),
    account_holder: z.string(),
    account_number: z.string(),
    card_number: z.string(),
    sheba_number: z.string(),
    vat_status: z.enum(["yes", "no"]),

    work_areas: z.array(supplierWorkAreaSchema),
    connected_goods: z.array(supplierConnectedGoodsSchema),

    documents: z.array(supplierDocumentSchema),
  })
  .superRefine((val, ctx) => {
    const require = (field: keyof SupplierFormValues, message: string) => {
      if (!String(val[field] ?? "").trim()) {
        ctx.addIssue({ code: "custom", path: [field], message });
      }
    };

    if (val.nature === "legal") {
      require("company_name", "نام شرکت الزامی است");
      require("registration_number", "شماره ثبت الزامی است");
      require("national_id", "شناسه ملی الزامی است");
      require("economic_code", "کد اقتصادی الزامی است");
      require("manager_name", "نام مدیرعامل الزامی است");
      require("manager_mobile", "شماره تماس مستقیم مدیرعامل الزامی است");
    } else {
      require("supplier_name", "نام تأمین‌کننده الزامی است");
      require("national_code", "کد ملی الزامی است");
    }

    require("head_office_address", "آدرس دقیق دفتر مرکزی الزامی است");
    require("warehouse_address", "آدرس انبار / کارگاه الزامی است");
    require("landline", "تلفن ثابت الزامی است");
    require("mobile", "تلفن همراه الزامی است");
    if (!val.supplier_marketer_id) {
      ctx.addIssue({ code: "custom", path: ["supplier_marketer_id"], message: "کارشناس تأمین را انتخاب کنید" });
    }

    require("financial_manager_name", "نام مدیر مالی / مسئول حسابداری الزامی است");
    require("account_holder", "نام صاحب حساب الزامی است");
    require("account_number", "شماره حساب الزامی است");
    require("sheba_number", "شماره شبا الزامی است");
  });

export type SupplierFormValues = z.infer<typeof supplierFormSchema>;

export const SUPPLIER_STEPS = [
  "اطلاعات هویتی و تماس",
  "اطلاعات مالی و حسابداری",
  "حوزه کالاهای تأمین‌کننده",
  "اسناد و پیوست‌ها",
] as const;

export const SUPPLIER_NATURE_OPTIONS = [
  { value: "legal", label: "حقوقی (شرکت ثبت‌شده)" },
  { value: "natural", label: "حقیقی (کارگاه‌های کوچک / هنرمندان مستقل)" },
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

export const WORK_AREA_OPTIONS = [
  "چاپ و بسته‌بندی",
  "صنایع دستی",
  "چرم",
  "آجیل و خوراکی",
] as const;

/** Persian labels for supplier fields, used to render approval-step slices. */
export const SUPPLIER_FIELD_LABELS: Record<string, string> = {
  nature: "ماهیت",
  name: "نام",
  legal_name: "نام حقوقی",
  company_name: "نام شرکت",
  registration_number: "شماره ثبت",
  national_id: "شناسه ملی",
  economic_code: "کد اقتصادی",
  supplier_name: "نام تأمین‌کننده",
  national_code: "کد ملی",
  email: "ایمیل",
  phone: "تلفن",
  head_office_address: "آدرس دفتر مرکزی",
  warehouse_address: "آدرس انبار / کارگاه",
  landline: "تلفن ثابت",
  mobile: "تلفن همراه",
  second_landline: "تلفن ثابت دوم",
  manager_name: "نام مدیرعامل",
  manager_mobile: "شماره تماس مستقیم مدیرعامل",
  sales_contact_name: "نام رابط فروش / ثبت سفارش",
  sales_contact_mobile: "شماره تماس مستقیم رابط",
  supplier_marketer_id: "کارشناس تأمین",
  financial_manager_name: "نام مدیر مالی / مسئول حسابداری",
  financial_manager_mobile: "شماره تماس مستقیم مدیر مالی",
  account_holder: "نام صاحب حساب تاییدشده",
  account_number: "شماره حساب",
  card_number: "شماره کارت",
  sheba_number: "شماره شبا",
  vat_status: "وضعیت مالیات بر ارزش افزوده",
  is_active: "وضعیت فعال بودن",
  status: "وضعیت تأمین‌کننده",
};