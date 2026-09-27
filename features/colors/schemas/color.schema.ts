// features/colors/schemas/color.schema.ts
import { z } from "zod";

/** Backend contract: exactly #RRGGBB. */
export const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export const colorFormSchema = z.object({
  name: z
    .string()
    .min(1, "نام رنگ الزامی است")
    .max(255, "نام رنگ حداکثر ۲۵۵ کاراکتر است"),
  hex: z.string().regex(HEX_COLOR_REGEX, "کد رنگ باید به صورت #RRGGBB باشد"),
  is_active: z.boolean(),
});

export type ColorFormValues = z.infer<typeof colorFormSchema>;