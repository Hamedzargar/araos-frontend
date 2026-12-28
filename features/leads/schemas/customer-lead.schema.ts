// features/leads/schemas/customer-lead.schema.ts
import { z } from "zod";
import { PHONE_TYPES } from "./lead.schema";
import { LANDLINE_PATTERN, MOBILE_PATTERN } from "@/lib/utils";

export const customerLeadCreateSchema = z
  .object({
    full_name: z.string().min(1, "نام و نام خانوادگی رابط الزامی است"),
    phone: z.string().optional(),
    phone_type: z.enum(PHONE_TYPES),
    phone_extension: z.string().optional(),
    lead_type: z.string().min(1, "نوع لید الزامی است"),
    interaction_type: z.string().min(1, "نوع تعامل الزامی است"),
    other_values: z.record(z.string(), z.string()).optional(),
    input_source_id: z.number().min(1, "کانال ورودی الزامی است"),
    referrer_name: z.string().optional(),
    referrer_phone: z.string().optional(),
    other_channel_name: z.string().optional(),
    note: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    const phone = (values.phone ?? "").trim();
    if (phone) {
      if (values.phone_type === "fixed" && !LANDLINE_PATTERN.test(phone)) {
        ctx.addIssue({
          code: "custom",
          path: ["phone"],
          message: "تلفن ثابت باید ۱۰ تا ۱۱ رقم و با ۰ شروع شود",
        });
      } else if (values.phone_type === "phone" && !MOBILE_PATTERN.test(phone)) {
        ctx.addIssue({
          code: "custom",
          path: ["phone"],
          message: "شماره همراه باید ۱۱ رقم و با ۰۹ شروع شود",
        });
      }
    }
    if (
      (values.phone_extension ?? "").trim() &&
      !/^\d{1,5}$/.test((values.phone_extension ?? "").trim())
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["phone_extension"],
        message: "داخلی باید حداکثر ۵ رقم باشد",
      });
    }
    if (
      (values.referrer_phone ?? "").trim() &&
      !MOBILE_PATTERN.test((values.referrer_phone ?? "").trim())
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["referrer_phone"],
        message: "شماره همراه معرف باید ۱۱ رقم و با ۰۹ شروع شود",
      });
    }
  });

export type CustomerLeadCreateFormValues = z.infer<
  typeof customerLeadCreateSchema
>;
