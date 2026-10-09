// features/sale-pricing/schemas/sale-price.schema.ts
import { z } from "zod";

/**
 * Sale price is entered in toman; the backend derives the dollar value and
 * saves both. The raw digit string is sent as a number.
 */
export const salePriceSchema = z.object({
  price_toman: z
    .string()
    .min(1, "قیمت فروش الزامی است")
    .refine((value) => Number(value) > 0, "قیمت فروش باید بزرگ‌تر از صفر باشد"),
});

export type SalePriceFormValues = z.infer<typeof salePriceSchema>;
