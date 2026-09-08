// features/data-table/index.tsx
export { DataTable } from "./components/data-table";
export type { DataTableProps } from "./types";
export { DataTablePagination } from "./components/data-table-pagination";
export { DataTableSearch } from "./components/data-table-search";
export { DataTableViewToggle } from "./components/data-table-view-toggle";

export { useDataTableParams, type UseDataTableParamsOptions } from "./hooks/use-data-table-params";
export { useDebouncedValue } from "./hooks/use-debounced-value";
export { createResourceHooks } from "./hooks/create-resource-hooks";
export { createResourceKeys } from "./lib/create-resource-keys";
export { buildSubRows } from "./lib/build-tree";
export type { RowWithSubRows } from "./lib/build-tree";
export {
  createResourceService,
  type ResourceService,
  type ResourceServiceOptions,
} from "./lib/create-resource-service";
export type {
  DataTableQueryParams,
  PaginatedResponse,
  PaginationMeta,
  ResourceQueryKeys,
} from "./types";
