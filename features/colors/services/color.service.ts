// features/colors/services/color.service.ts
import { createResourceService } from "@/features/data-table";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { Color } from "../types";
import { ColorFormValues } from "../schemas/color.schema";

export const colorService = createResourceService<Color, ColorFormValues>(
  `${ADMIN_API_PREFIX}/colors`,
  { unwrapKey: "color" }
);