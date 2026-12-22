"use client";

// features/design-projects/hooks/use-design-projects.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { designProjectService } from "../services/design-project.service";
import type {
  DesignFinalBriefValues,
  DesignProjectItemValues,
} from "../schemas/design-project.schema";
import type { DesignProjectQueryParams } from "../types";

export const DESIGN_PROJECT_QUERY_KEYS =
  createResourceKeys<DesignProjectQueryParams>("design-projects");

/** Design-projects dashboard list (metrics + rows). */
export function useDesignProjects(params?: DesignProjectQueryParams) {
  return useQuery({
    queryKey: DESIGN_PROJECT_QUERY_KEYS.list(params),
    queryFn: () => designProjectService.getList(params),
    placeholderData: keepPreviousData,
  });
}

/** Main project view (header + items + final brief). */
export function useDesignProject(id: number) {
  return useQuery({
    queryKey: DESIGN_PROJECT_QUERY_KEYS.detail(id),
    queryFn: () => designProjectService.getById(id),
    enabled: !!id,
  });
}

/** Update / approve a component row (`PUT .../items/{item}`). */
export function useUpdateDesignItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      itemId,
      payload,
    }: {
      projectId: number;
      itemId: number;
      payload: DesignProjectItemValues;
    }) => designProjectService.updateItem(projectId, itemId, payload),
    onSuccess: (_, { projectId }) =>
      queryClient.invalidateQueries({
        queryKey: DESIGN_PROJECT_QUERY_KEYS.detail(projectId),
      }),
  });
}

/** Approve a whole part (`POST .../parts/{part}/approve`). */
export function useApproveDesignPart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, part }: { projectId: number; part: string }) =>
      designProjectService.approvePart(projectId, part),
    onSuccess: (_, { projectId }) =>
      queryClient.invalidateQueries({
        queryKey: DESIGN_PROJECT_QUERY_KEYS.detail(projectId),
      }),
  });
}

/** Update / approve the final brief (`PUT .../final-brief`). */
export function useUpdateDesignFinalBrief() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: number;
      payload: DesignFinalBriefValues;
    }) => designProjectService.updateFinalBrief(projectId, payload),
    onSuccess: (_, { projectId }) =>
      queryClient.invalidateQueries({
        queryKey: DESIGN_PROJECT_QUERY_KEYS.detail(projectId),
      }),
  });
}

/** Take an unassigned component row (`POST .../items/{item}/take`). */
export function useTakeDesignItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      itemId,
    }: {
      projectId: number;
      itemId: number;
    }) => designProjectService.takeItem(projectId, itemId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: DESIGN_PROJECT_QUERY_KEYS.all,
      }),
  });
}

/** Take an unassigned final brief (`POST .../final-brief/take`). */
export function useTakeDesignFinalBrief() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: number) =>
      designProjectService.takeFinalBrief(projectId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: DESIGN_PROJECT_QUERY_KEYS.all,
      }),
  });
}

/** Change / clear a component row assignee (`PUT .../items/{item}/assignee`). */
export function useAssignDesignItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      itemId,
      assignedAdminId,
    }: {
      projectId: number;
      itemId: number;
      assignedAdminId: number | null;
    }) => designProjectService.assignItem(projectId, itemId, assignedAdminId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: DESIGN_PROJECT_QUERY_KEYS.all,
      }),
  });
}

/** Change / clear the final brief assignee (`PUT .../final-brief/assignee`). */
export function useAssignDesignFinalBrief() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      assignedAdminId,
    }: {
      projectId: number;
      assignedAdminId: number | null;
    }) => designProjectService.assignFinalBrief(projectId, assignedAdminId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: DESIGN_PROJECT_QUERY_KEYS.all,
      }),
  });
}

/**
 * Maps a component row's `rejection_reason_id` to its title. Design rejections
 * use the `supply_order_design` / `supply_order` contexts (design-operation.md §8).
 */
export function useDesignRejectionReasonMap() {
  const design = useRejectionReasons("supply_order_design");
  const supply = useRejectionReasons("supply_order");
  const map = new Map<number, string>();
  for (const reason of design.data ?? []) map.set(reason.id, reason.title);
  for (const reason of supply.data ?? []) map.set(reason.id, reason.title);
  return map;
}
