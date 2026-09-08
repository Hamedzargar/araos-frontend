// features/extra-fees/services/extra-fee.service.ts
import { createResourceService } from "@/features/data-table";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { ExtraFee } from "../types";
import { ExtraFeeFormValues } from "../schemas/extra-fee.schema";

export const extraFeeService = createResourceService<ExtraFee, ExtraFeeFormValues>(
  `${ADMIN_API_PREFIX}/extra-fees`,
  { unwrapKey: "fee" }
);