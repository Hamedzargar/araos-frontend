// features/data-table/types/index.ts
import type { RowData } from "@tanstack/react-table";
import type { ServerTable } from "../lib/server-table";

/** Base query params every Laravel-backed listing understands. */
export interface DataTableQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  trash?: boolean;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from?: number;
  to?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta?: PaginationMeta;
  links?: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
}

/** Standard query-key tree for a resource, as produced by createResourceKeys(). */
export interface ResourceQueryKeys<TParams = unknown> {
  all: readonly string[];
  lists: () => readonly [...readonly string[], "list"];
  list: (params?: TParams) => readonly unknown[];
  trashed: (params?: TParams) => readonly unknown[];
  details: () => readonly [...readonly string[], "detail"];
  detail: (id: number) => readonly unknown[];
}

export interface DataTableProps<TData extends RowData> {
  table: ServerTable<TData>;
  isLoading?: boolean;
  isNested?: boolean;
  loadingMessage?: string;
  emptyMessage?: string;
}
