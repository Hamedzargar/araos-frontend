// features/price-inquiries/schemas/quote.schema.ts
import { z } from "zod";

export const quoteSchema = z.object({
  price: z
    .string()
    .min(1, "قیمت تقریبی خرید الزامی است")
    .refine((value) => Number(value) >= 1, "قیمت باید بزرگ‌تر از صفر باشد"),
  lead_time_days: z
    .string()
    .min(1, "زمان آماده‌سازی تقریبی الزامی است")
    .refine(
      (value) => Number(value) >= 0,
      "زمان آماده‌سازی نمی‌تواند منفی باشد"
    ),
  description: z.string(),
});

export type QuoteFormValues = z.infer<typeof quoteSchema>;
