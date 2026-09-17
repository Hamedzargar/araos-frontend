// features/users/schemas/user.schema.ts
import { z } from "zod";
import { DepartmentRoleName } from "@/features/department/types/department.types";

export const adminFormSchema = z.object({
  first_name: z.string().min(1, "نام الزامی است"),
  last_name: z.string().min(1, "نام خانوادگی الزامی است"),
  email: z.string().email("ایمیل معتبر نیست"),
  phone: z.string().optional(),
  status: z.enum(["active", "suspended"]),
  // Empty string keeps the current password on edit; non-empty must be >= 8.
  password: z
    .union([z.literal(""), z.string().min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد")])
    .optional(),
  password_confirmation: z.string().optional(),
  departments: z.array(z.object({
    department_id: z.number().min(1, "واحد الزامی است"),
    role: z.enum(["manager", "specialist", "viewer"], { message: "نقش معتبر نیست" }),
    is_primary: z.boolean(),
  })).optional(),
  /** User-specific permission overrides granted on top of the role. */
  direct_permissions: z.array(z.string()).optional(),
}).refine((data) => !data.password || data.password === data.password_confirmation, {
  message: "تایید رمز عبور مطابقت ندارد",
  path: ["password_confirmation"],
});

export type AdminFormValues = z.infer<typeof adminFormSchema>;

export const ADMIN_STATUS_OPTIONS = [
  { value: "active", label: "فعال" },
  { value: "suspended", label: "تعلیق شده" },
] as const;

/** Human-readable labels for team-based department roles. */
export const DEPARTMENT_ROLE_LABELS: Record<DepartmentRoleName, string> = {
  manager: "مدیر",
  specialist: "متخصص",
  viewer: "مشاهده‌کننده",
};

export const DEPARTMENT_ROLE_OPTIONS = (
  Object.entries(DEPARTMENT_ROLE_LABELS) as [DepartmentRoleName, string][]
).map(([value, label]) => ({ value, label }));

export const departmentFormSchema = z.object({
  name: z.string().min(1, "نام واحد الزامی است").max(255, "حداکثر ۲۵۵ کاراکتر"),
  slug: z.string().min(1, "اسلاگ الزامی است").max(255, "حداکثر ۲۵۵ کاراکتر"),
  description: z.string().nullable().optional(),
  is_active: z.boolean(),
});

export type DepartmentFormValues = z.infer<typeof departmentFormSchema>;