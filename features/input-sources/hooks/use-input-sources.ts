// features/input-sources/hooks/use-input-sources.ts
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import type { DataTableQueryParams } from "@/features/data-table/types";
import { inputSourceService } from "../services/input-source.service";

export const INPUT_SOURCE_QUERY_KEYS =
  createResourceKeys<DataTableQueryParams>("input-sources");

const inputSourceHooks = createResourceHooks({
  keys: INPUT_SOURCE_QUERY_KEYS,
  service: inputSourceService,
});

export function useInputSources(params?: DataTableQueryParams) {
  return inputSourceHooks.useList(params);
}

export function useInputSourceMutations() {
  return inputSourceHooks.useMutations();
}
