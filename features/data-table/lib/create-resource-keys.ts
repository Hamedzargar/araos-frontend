// features/data-table/lib/create-resource-keys.ts
import { ResourceQueryKeys } from "../types";

/**
 * Builds the standard TanStack Query key tree for a resource so every
 * feature shares the same invalidation semantics:
 *   all       -> invalidate everything of this resource
 *   lists()   -> invalidate all list variants (list + trashed)
 *   list(p)   -> one paginated list
 *   trashed(p)-> one paginated trashed list
 *   detail(id)-> one entity
 */
export function createResourceKeys<TParams = unknown>(
  resource: string
): ResourceQueryKeys<TParams> {
  const all = [resource] as const;
  return {
    all,
    lists: () => [...all, "list"] as const,
    list: (params?: TParams) => [...all, "list", params ?? {}] as const,
    trashed: (params?: TParams) => [...all, "trashed", params ?? {}] as const,
    details: () => [...all, "detail"] as const,
    detail: (id: number) => [...all, "detail", id] as const,
  };
}
