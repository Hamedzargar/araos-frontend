// features/data-table/lib/build-tree.ts
/**
 * Converts a flat `parent_id`-ordered list OR an already-nested
 * `children` tree into TanStack-compatible `subRows` nested data.
 *
 * Nested API responses (rows carrying `children`) are passed through;
 * flat rows are rebuilt into a tree using `parent_id`.
 */

export interface TreeLike {
  id: number;
  parent_id?: number | null;
  children?: Array<TreeLike> | null;
}

export type RowWithSubRows<T> = T & { subRows: RowWithSubRows<T>[] };

function toSubRows(values: TreeLike[]): RowWithSubRows<TreeLike>[] {
  const hasNestedChildren = values.some(
    (r) => Array.isArray(r.children) && r.children.length > 0
  );

  if (hasNestedChildren) {
    return values.map((r) => ({
      ...r,
      children: undefined,
      subRows: r.children ? toSubRows(r.children) : [],
    })) as unknown as RowWithSubRows<TreeLike>[];
  }

  const map = new Map<number, RowWithSubRows<TreeLike>>();
  values.forEach((r) => map.set(r.id, { ...r, subRows: [] } as RowWithSubRows<TreeLike>));
  const roots: RowWithSubRows<TreeLike>[] = [];
  map.forEach((node) => {
    const pid = node.parent_id;
    if (pid != null && map.has(pid)) {
      map.get(pid)!.subRows.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

/** Builds `subRows` for TanStack tree tables (no op when already flat). */
export function buildSubRows<T>(rows: T[]): RowWithSubRows<T>[] {
  return toSubRows(rows as unknown as TreeLike[]) as unknown as RowWithSubRows<T>[];
}