// features/design-projects/schemas/design-project.schema.ts
import { z } from "zod";

export const designControlStatusSchema = z.enum([
  "unchanged",
  "substituted",
  "new_file_needed",
]);

/** Body of `PUT /admin/design-projects/{project}/items/{item}` (design-operation.md §6). */
export const designProjectItemSchema = z.object({
  design_control_status: designControlStatusSchema.optional(),
  substituted_product_id: z.number().nullish(),
  branding_type: z.string().nullish(),
  width: z.number().nullish(),
  height: z.number().nullish(),
  box_dimensions: z.string().nullish(),
  box_material: z.string().nullish(),
  item_type: z.string().nullish(),
  has_substituted_goods: z.boolean().optional(),
  substitution_reason: z.string().nullish(),
  notes: z.string().nullish(),
  approved: z.boolean().optional(),
  media_ids: z.array(z.number()).optional(),
});

/** Body of `PUT /admin/design-projects/{project}/final-brief`. */
export const designFinalBriefSchema = z.object({
  notes: z.string().nullish(),
  approved: z.boolean().optional(),
  media_ids: z.array(z.number()).optional(),
});

export type DesignProjectItemValues = z.infer<typeof designProjectItemSchema>;
export type DesignFinalBriefValues = z.infer<typeof designFinalBriefSchema>;
