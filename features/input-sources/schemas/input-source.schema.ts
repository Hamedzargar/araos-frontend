// features/input-sources/schemas/input-source.schema.ts
import { z } from "zod";

export const inputSourceSchema = z.object({
  name: z.string().min(1, "نام کانال الزامی است"),
  description: z.string().optional(),
  is_active: z.boolean(),
});

export type InputSourceFormValues = z.infer<typeof inputSourceSchema>;
