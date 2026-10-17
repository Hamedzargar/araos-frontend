// features/leads/schemas/lead.schema.ts
import { z } from "zod";

export const leadCreateSchema = z
  .object({
    full_name: z.string().min(1, "نام و نام خانوادگی الزامی است"),
    /** Existing customer picked from the org-name search (optional). */
    customer_id: z.number().nullable().optional(),
    /** Free-text org name; required only when no existing customer is picked. */
    organization_name: z.string().optional(),
    organizational_unit: z.string().optional(),
    organizational_position: z.string().optional(),
    phone: z.string().min(1, "شماره تماس الزامی است"),
    email: z
      .string()
      .email("فرمت ایمیل نامعتبر است")
      .optional()
      .or(z.literal("")),
    input_source_id: z.number().min(1, "کانال ورودی الزامی است"),
    industry: z.string().min(1, "حوزه کاری سازمان الزامی است"),
    initial_note: z.string().optional(),
    is_outbound: z.boolean(),
    /** Required only when `is_outbound` is true. */
    admin_id: z.number().nullable().optional(),
  })
  .superRefine((val, ctx) => {
    if (!val.customer_id && !val.organization_name?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["organization_name"],
        message: "نام سازمان یا انتخاب مشتری الزامی است",
      });
    }
    if (val.is_outbound && !val.admin_id) {
      ctx.addIssue({
        code: "custom",
        path: ["admin_id"],
        message: "برای لیدهای تهاجمی انتخاب کارشناس الزامی است",
      });
    }
  });

export type LeadCreateFormValues = z.infer<typeof leadCreateSchema>;
