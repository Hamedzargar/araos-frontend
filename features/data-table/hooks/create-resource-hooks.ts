// features/data-table/hooks/create-resource-hooks.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { DataTableQueryParams, ResourceQueryKeys } from "../types";
import { ResourceService } from "../lib/create-resource-service";

/**
 * Factory for the standard listing/CRUD hooks of a resource. Features call it
 * once (typically next to their service) and re-export the results under
 * domain names — see features/products/hooks/use-products.ts.
 */
export function createResourceHooks<
  TData,
  TPayload = unknown,
  TParams extends DataTableQueryParams = DataTableQueryParams,
>({
  keys,
  service,
}: {
  keys: ResourceQueryKeys<TParams>;
  service: ResourceService<TData, TPayload>;
}) {
  const useList = (params?: TParams, enabled = true) =>
    useQuery({
      queryKey: keys.list(params),
      queryFn: () => service.getList(params),
      placeholderData: keepPreviousData,
      enabled,
    });

  const useTrashedList = (params?: TParams, enabled = true) =>
    useQuery({
      queryKey: keys.trashed(params),
      queryFn: () => service.getTrashedList(params),
      placeholderData: keepPreviousData,
      enabled,
    });

  const useDetail = (id: number) =>
    useQuery({
      queryKey: keys.detail(id),
      queryFn: () => service.getById(id),
      enabled: !!id,
    });

  const useMutations = () => {
    const queryClient = useQueryClient();

    const invalidateAll = () =>
      queryClient.invalidateQueries({ queryKey: keys.all });

    const create = useMutation({
      mutationFn: (payload: TPayload) => service.create(payload),
      onSuccess: invalidateAll,
    });

    const update = useMutation({
      mutationFn: ({ id, payload }: { id: number; payload: TPayload }) =>
        service.update(id, payload),
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({ queryKey: keys.detail(variables.id) });
        invalidateAll();
      },
    });

    const remove = useMutation({
      mutationFn: (id: number) => service.remove(id),
      onSuccess: invalidateAll,
    });

    const restore = useMutation({
      mutationFn: (id: number) => service.restore(id),
      onSuccess: invalidateAll,
    });

    const forceDelete = useMutation({
      mutationFn: (id: number) => service.forceDelete(id),
      onSuccess: invalidateAll,
    });

    return { create, update, remove, restore, forceDelete };
  };

  return { useList, useTrashedList, useDetail, useMutations };
}
