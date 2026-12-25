// features/leads/schemas/lead.schema.ts
import { z } from "zod";

export const PHONE_TYPES = ["phone", "fixed"] as const;

export const leadCreateSchema = z
  .object({
    trade_name: z.string().min(1, "نام تجاری الزامی است"),
    organizational_unit: z.string().min(1, "واحد سازمانی الزامی است"),
    full_name: z.string().min(1, "نام و نام خانوادگی رابط الزامی است"),
    phone_type: z.enum(PHONE_TYPES),
    phone: z.string().optional(),
    phone_extension: z.string().optional(),
    lead_type: z.string().min(1, "نوع لید الزامی است"),
    interaction_type: z.string().min(1, "نوع تعامل الزامی است"),
    other_values: z.record(z.string(), z.string()).optional(),
    input_source_id: z.number().min(1, "کانال ورودی الزامی است"),
    referrer_name: z.string().optional(),
    referrer_phone: z.string().optional(),
    other_channel_name: z.string().optional(),
    note: z.string().optional(),
    phones: z
      .array(
        z.object({
          type: z.enum(PHONE_TYPES),
          number: z.string(),
          extension: z.string().optional(),
        })
      )
      .optional(),
  })
  .superRefine((values, ctx) => {
    if (values.phone_type !== "fixed" && values.phone_extension?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["phone_extension"],
        message: "داخلی فقط برای شماره ثابت مجاز است",
      });
    }
  });

export type LeadCreateFormValues = z.infer<typeof leadCreateSchema>;
