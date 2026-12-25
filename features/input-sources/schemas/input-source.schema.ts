// features/input-sources/schemas/input-source.schema.ts
import { z } from "zod";

export const inputSourceSchema = z.object({
  name: z.string().min(1, "نام کانال الزامی است"),
  description: z.string().optional(),
  is_active: z.boolean(),
  score: z
    .number()
    .int("امتیاز باید عدد صحیح باشد")
    .min(0, "امتیاز بین ۰ تا ۱۰ است")
    .max(10, "امتیاز بین ۰ تا ۱۰ است")
    .nullable()
    .optional(),
});

export type InputSourceFormValues = z.infer<typeof inputSourceSchema>;
