// features/extra-fees/hooks/use-extra-fees.ts
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import { extraFeeService } from "../services/extra-fee.service";
import type { ExtraFeeQueryParams } from "../types";

export const EXTRA_FEE_QUERY_KEYS =
  createResourceKeys<ExtraFeeQueryParams>("extra-fees");

const extraFeeHooks = createResourceHooks({
  keys: EXTRA_FEE_QUERY_KEYS,
  service: extraFeeService,
});

export function useExtraFees(params?: ExtraFeeQueryParams) {
  return extraFeeHooks.useList(params);
}

export function useExtraFee(id: number) {
  return extraFeeHooks.useDetail(id);
}

export function useExtraFeeMutations() {
  const { create, update, remove, restore, forceDelete } =
    extraFeeHooks.useMutations();

  return {
    createExtraFee: create,
    updateExtraFee: update,
    deleteExtraFee: remove,
    restoreExtraFee: restore,
    forceDeleteExtraFee: forceDelete,
  };
}