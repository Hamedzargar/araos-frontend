// features/input-sources/services/input-source.service.ts
import { createResourceService } from "@/features/data-table";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { InputSource } from "../types";
import type { InputSourceFormValues } from "../schemas/input-source.schema";

export const inputSourceService = createResourceService<
  InputSource,
  InputSourceFormValues
>(`${ADMIN_API_PREFIX}/input-sources`, { unwrapKey: "input_source" });
