// features/inquiries/schemas/pricing.schema.ts
import { z } from "zod";

export const leadTimeRangeSchema = z.object({
  max_quantity: z.string().min(1, "حداکثر تعداد الزامی است"),
  normal_days: z.string().min(1, "زمان عادی الزامی است"),
  vip_days: z.string().min(1, "زمان VIP الزامی است"),
});

/**
 * unit_of_measure_id is intentionally NOT part of the form — per the backend
 * contract it is read-only and taken from the product identity card
 * (product.unit_of_measure.id) when building the save payload.
 */
export const pricingSchema = z
  .object({
    can_supply: z.enum(["yes", "no"]),
    offered_price: z.string(),
    lead_time_ranges: z.array(leadTimeRangeSchema),
    price_ttl: z.string(),
    notes: z.string(),
    not_suppliable_reason: z.string(),
  })
  .superRefine((val, ctx) => {
    const require = (path: string[], message: string) => {
      ctx.addIssue({ code: "custom", path, message });
    };

    if (val.can_supply === "yes") {
      if (!String(val.offered_price ?? "").trim()) {
        require(["offered_price"], "قیمت خرید ادعایی الزامی است");
      }
      if (val.lead_time_ranges.length === 0) {
        require(["lead_time_ranges"], "حداقل یک بازه زمان آماده‌سازی اضافه کنید");
      }
      if (!String(val.price_ttl ?? "").trim()) {
        require(["price_ttl"], "مدت اعتبار قیمت الزامی است");
      }
    } else {
      if (!String(val.not_suppliable_reason ?? "").trim()) {
        require(["not_suppliable_reason"], "دلیل قابل تامین نبودن کالا را ثبت کنید");
      }
    }
  });

export type PricingFormValues = z.infer<typeof pricingSchema>;