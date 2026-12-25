// features/leads/schemas/customer-lead.schema.ts
import { z } from "zod";
import { PHONE_TYPES } from "./lead.schema";

export const customerLeadCreateSchema = z.object({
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
});

export type CustomerLeadCreateFormValues = z.infer<
  typeof customerLeadCreateSchema
>;
