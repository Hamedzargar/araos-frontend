// features/customers/schemas/customer.schema.ts
import { z } from "zod";
import { PHONE_PATTERN, POSTAL_CODE_PATTERN } from "@/lib/utils";

export const customerAddressSchema = z.object({
  id: z.number().optional(),
  address_name: z.string().min(1, "عنوان آدرس الزامی است"),
  state_id: z.number().min(1, "استان الزامی است"),
  city_id: z.number().min(1, "شهر الزامی است"),
  address_detail: z.string().min(1, "نشانی کامل الزامی است"),
  postal_code: z
    .string()
    .min(1, "کد پستی الزامی است")
    .regex(POSTAL_CODE_PATTERN, "کد پستی باید دقیقاً ۱۰ رقم باشد"),
  phone_number: z
    .string()
    .optional()
    .refine(
      (value) => !value || PHONE_PATTERN.test(value),
      "شماره تماس معتبر نیست (همراه ۱۱ رقمی یا ثابت ۱۰ تا ۱۱ رقمی)"
    ),
  is_default: z.boolean(),
});

export const customerRelationSchema = z.object({
  id: z.number().optional(),
  full_name: z.string().min(1, "نام و نام خانوادگی الزامی است"),
  phone: z
    .string()
    .min(1, "تلفن الزامی است")
    .regex(
      PHONE_PATTERN,
      "شماره تماس معتبر نیست (همراه ۱۱ رقمی یا ثابت ۱۰ تا ۱۱ رقمی)"
    ),
  email: z
    .string()
    .email("فرمت ایمیل نامعتبر است")
    .optional()
    .or(z.literal("")),
  organizational_unit: z.string().min(1, "واحد سازمانی الزامی است"),
  organizational_position: z.string().min(1, "سمت سازمانی الزامی است"),
  is_default: z.boolean(),
  relationship_description: z.string().optional(),
});

export const customerFormSchema = z.object({
  legal_name: z.string().min(1, "نام حقوقی الزامی است"),
  trade_name: z.string().min(1, "نام تجاری الزامی است"),
  industry: z.string().min(1, "صنعت الزامی است"),
  other_industry: z.string().optional(),
  other_values: z.record(z.string(), z.string()).optional(),
  organization_type: z.string().optional(),
  website: z.string().optional(),
  email: z
    .string()
    .email("فرمت ایمیل نامعتبر است")
    .optional()
    .or(z.literal("")),
  national_id: z
    .string()
    .min(1, "شناسه ملی الزامی است")
    .regex(/^\d{11}$/, "شناسه ملی باید دقیقاً ۱۱ رقم باشد"),
  sepidar_code: z.string().min(1, "کد سپیدار الزامی است"),
  economic_code: z
    .string()
    .optional()
    .refine(
      (value) => !value || (/^\d+$/.test(value) && value.length <= 14),
      "کد اقتصادی باید فقط رقم و حداکثر ۱۴ رقم باشد"
    ),
  number_of_employees: z.number().nullable().optional(),
  is_active: z.boolean(),
  addresses: z.array(customerAddressSchema).min(1, "حداقل یک آدرس الزامی است"),
  relations: z.array(customerRelationSchema).min(1, "حداقل یک رابطه الزامی است"),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;

export const customerBasicSchema = customerFormSchema.pick({
  legal_name: true,
  trade_name: true,
  industry: true,
  other_industry: true,
  other_values: true,
  organization_type: true,
  website: true,
  email: true,
  national_id: true,
  sepidar_code: true,
  economic_code: true,
  number_of_employees: true,
  is_active: true,
});

export type CustomerBasicValues = z.infer<typeof customerBasicSchema>;
export type CustomerAddressValues = z.infer<typeof customerAddressSchema>;
export type CustomerRelationValues = z.infer<typeof customerRelationSchema>;

export const CUSTOMER_STEPS = [
  "اطلاعات پایه",
  "آدرس‌ها",
  "روابط مشتری",
] as const;
