// features/leads/schemas/lead.schema.ts
import { z } from "zod";
import {
  LANDLINE_PATTERN,
  MOBILE_PATTERN,
} from "@/lib/utils";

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
    (values.phones ?? []).forEach((row, index) => {
      const number = row.number.trim();
      if (!number) return;
      if (row.type === "phone" && !MOBILE_PATTERN.test(number)) {
        ctx.addIssue({
          code: "custom",
          path: ["phones", index, "number"],
          message: "شماره همراه باید ۱۱ رقم و با ۰۹ شروع شود",
        });
      } else if (row.type === "fixed" && !LANDLINE_PATTERN.test(number)) {
        ctx.addIssue({
          code: "custom",
          path: ["phones", index, "number"],
          message: "تلفن ثابت باید ۱۰ تا ۱۱ رقم و با ۰ شروع شود",
        });
      }
      if ((row.extension ?? "").trim() && !/^\d{1,5}$/.test((row.extension ?? "").trim())) {
        ctx.addIssue({
          code: "custom",
          path: ["phones", index, "extension"],
          message: "داخلی باید حداکثر ۵ رقم باشد",
        });
      }
    });
  });

export type LeadCreateFormValues = z.infer<typeof leadCreateSchema>;
