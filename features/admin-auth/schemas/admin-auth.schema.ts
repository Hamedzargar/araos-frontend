// features/admin-auth/schemas/admin-auth.schema.ts
import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z
    .string()
    .min(1, "ایمیل خود را وارد کنید")
    .email("فرمت ایمیل نامعتبر است"),
  password: z
    .string()
    .min(1, "کلمه عبور خود را وارد کنید")
    .min(6, "کلمه عبور باید حداقل ۶ کاراکتر باشد"),
});

export type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;
