// features/showroom-slots/schemas/showroom-slot.schema.ts
import { z } from "zod";

export const showroomSlotSchema = z.object({
  date: z.string().min(1, "تاریخ الزامی است"),
  start_time: z.string().min(1, "ساعت شروع الزامی است"),
  end_time: z.string().min(1, "ساعت پایان الزامی است"),
  status: z.string().min(1, "وضعیت الزامی است"),
});

export type ShowroomSlotFormValues = z.infer<typeof showroomSlotSchema>;
