// lib/tree-options.ts

export interface TreeOption {
  value: number;
  label: string;
  /** Nesting level (0 = root). Used to indent the option inside a dropdown. */
  depth: number;
}

interface TreeNode {
  id: number;
  name: string;
  children?: TreeNode[];
}

/**
 * Flattens a parent/child tree into select options (parents first), keeping the
 * label clean and recording the nesting `depth` for dropdown indentation.
 */
export function treeToOptions(nodes: TreeNode[], depth = 0): TreeOption[] {
  return nodes.flatMap((node) => [
    { value: node.id, label: node.name, depth },
    ...treeToOptions(node.children ?? [], depth + 1),
  ]);
}

/** Indented label used to render a tree option inside a select dropdown. */
export function treeOptionLabel(option: { label: string; depth?: number }): string {
  return `${"— ".repeat(option.depth ?? 0)}${option.label}`;
}
