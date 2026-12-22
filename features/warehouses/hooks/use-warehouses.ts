// features/warehouses/hooks/use-warehouses.ts
"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { warehouseService } from "../services/warehouse.service";
import type { WarehouseFormValues } from "../schemas/warehouse.schema";
import type {
  AdjustStockPayload,
  WarehouseQueryParams,
  WarehouseStockQueryParams,
  WarehouseUpdatePayload,
  WarehouseUserQueryParams,
} from "../types";

export const WAREHOUSE_QUERY_KEYS =
  createResourceKeys<WarehouseQueryParams>("warehouses");

export function useWarehouses(params?: WarehouseQueryParams, enabled = true) {
  return useQuery({
    queryKey: WAREHOUSE_QUERY_KEYS.list(params),
    queryFn: () => warehouseService.getList(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useWarehouse(id: number) {
  return useQuery({
    queryKey: WAREHOUSE_QUERY_KEYS.detail(id),
    queryFn: () => warehouseService.getById(id),
    enabled: !!id,
  });
}

export function useWarehouseMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: WAREHOUSE_QUERY_KEYS.all });

  const create = useMutation({
    mutationFn: (payload: WarehouseFormValues) => warehouseService.create(payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: WarehouseUpdatePayload;
    }) => warehouseService.update(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: WAREHOUSE_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => warehouseService.remove(id),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

export function useWarehouseUsers(
  id: number,
  params?: WarehouseUserQueryParams,
  enabled = true
) {
  return useQuery({
    queryKey: [...WAREHOUSE_QUERY_KEYS.detail(id), "users", params ?? {}],
    queryFn: () => warehouseService.getUsers(id, params),
    placeholderData: keepPreviousData,
    enabled: !!id && enabled,
  });
}

export function useWarehouseUserMutations(id: number) {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: [...WAREHOUSE_QUERY_KEYS.detail(id), "users"],
    });
    queryClient.invalidateQueries({ queryKey: WAREHOUSE_QUERY_KEYS.all });
  };

  const assign = useMutation({
    mutationFn: (adminId: number) => warehouseService.assignUser(id, adminId),
    onSuccess: invalidate,
  });

  const unassign = useMutation({
    mutationFn: (adminId: number) => warehouseService.unassignUser(id, adminId),
    onSuccess: invalidate,
  });

  return { assign, unassign };
}

export function useWarehouseStock(params: WarehouseStockQueryParams) {
  return useQuery({
    queryKey: ["warehouse-stock", params],
    queryFn: () => warehouseService.getStock(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdjustStock() {
  const queryClient = useQueryClient();
  const adjust = useMutation({
    mutationFn: (payload: AdjustStockPayload) =>
      warehouseService.adjustStock(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["warehouse-stock"] }),
  });
  return { adjust };
}
