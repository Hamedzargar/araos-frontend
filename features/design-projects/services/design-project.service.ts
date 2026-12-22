// features/design-projects/services/design-project.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  DesignFinalBriefValues,
  DesignProjectItemValues,
} from "../schemas/design-project.schema";
import type {
  DesignProjectDetail,
  DesignProjectListResponse,
  DesignProjectQueryParams,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/design-projects`;

export const designProjectService = {
  /** GET /admin/design-projects — dashboard (metrics + paginated list). */
  async getList(
    params?: DesignProjectQueryParams
  ): Promise<DesignProjectListResponse> {
    const { data } = await adminApiClient.get<DesignProjectListResponse>(BASE, {
      params,
    });
    return data;
  },

  /** GET /admin/design-projects/{project} — main project view. */
  async getById(id: number): Promise<DesignProjectDetail> {
    const { data } = await adminApiClient.get<{
      data: { project: DesignProjectDetail };
    }>(`${BASE}/${id}`);
    return data.data.project;
  },

  /** PUT /admin/design-projects/{project}/items/{item} — update/approve a component row. */
  async updateItem(
    projectId: number,
    itemId: number,
    payload: DesignProjectItemValues
  ): Promise<void> {
    await adminApiClient.put(`${BASE}/${projectId}/items/${itemId}`, payload);
  },

  /** POST /admin/design-projects/{project}/items/{item}/take — assign current admin. */
  async takeItem(projectId: number, itemId: number): Promise<void> {
    await adminApiClient.post(`${BASE}/${projectId}/items/${itemId}/take`);
  },

  /** PUT /admin/design-projects/{project}/items/{item}/assignee — manager only. */
  async assignItem(
    projectId: number,
    itemId: number,
    assignedAdminId: number | null
  ): Promise<void> {
    await adminApiClient.put(`${BASE}/${projectId}/items/${itemId}/assignee`, {
      assigned_admin_id: assignedAdminId,
    });
  },

  /** POST /admin/design-projects/{project}/final-brief/take — assign current admin. */
  async takeFinalBrief(projectId: number): Promise<void> {
    await adminApiClient.post(`${BASE}/${projectId}/final-brief/take`);
  },

  /** PUT /admin/design-projects/{project}/final-brief/assignee — manager only. */
  async assignFinalBrief(
    projectId: number,
    assignedAdminId: number | null
  ): Promise<void> {
    await adminApiClient.put(`${BASE}/${projectId}/final-brief/assignee`, {
      assigned_admin_id: assignedAdminId,
    });
  },

  /** POST /admin/design-projects/{project}/parts/{part}/approve — approve a whole part. */
  async approvePart(projectId: number, part: string): Promise<void> {
    await adminApiClient.post(`${BASE}/${projectId}/parts/${part}/approve`);
  },

  /** PUT /admin/design-projects/{project}/final-brief — update/approve the final brief. */
  async updateFinalBrief(
    projectId: number,
    payload: DesignFinalBriefValues
  ): Promise<void> {
    await adminApiClient.put(`${BASE}/${projectId}/final-brief`, payload);
  },
};
