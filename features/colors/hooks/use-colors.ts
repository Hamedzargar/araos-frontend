// features/colors/hooks/use-colors.ts
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import { colorService } from "../services/color.service";
import type { ColorQueryParams } from "../types";

export const COLOR_QUERY_KEYS = createResourceKeys<ColorQueryParams>("colors");

const colorHooks = createResourceHooks({
  keys: COLOR_QUERY_KEYS,
  service: colorService,
});

export function useColors(params?: ColorQueryParams) {
  return colorHooks.useList(params);
}

export function useColorMutations() {
  const { create, update, remove } = colorHooks.useMutations();

  return {
    createColor: create,
    updateColor: update,
    deleteColor: remove,
  };
}