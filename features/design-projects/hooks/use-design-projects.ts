"use client";

// features/design-projects/hooks/use-design-projects.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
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
