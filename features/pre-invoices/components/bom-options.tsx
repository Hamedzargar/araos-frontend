"use client";

// features/pre-invoices/components/bom-options.tsx
import { FormField } from "@/components/ui/form-field";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import type { BomItem } from "@/features/bundles/types/bundle.types";

interface BomOptionsProps {
  nodes: BomItem[];
  alternativeChoices: Record<number, number>;
  onAlternativeChange: (bomItemId: number, productId: number) => void;
  customDesignNeeded: Record<number, boolean>;
  onCustomDesignChange: (bomItemId: number, needed: boolean) => void;
}

/**
 * Renders the cart options required by a bundle's BOM tree:
 * `alternative` → product picker, `custom_design` → needed toggle,
 * `null` → always included (nothing to choose).
 */
export function BomOptions({
  nodes,
  alternativeChoices,
  onAlternativeChange,
  customDesignNeeded,
  onCustomDesignChange,
}: BomOptionsProps) {
  return (
    <div className="space-y-3">
      {nodes.map((node, index) => (
        <BomNode
          key={node.id ?? `${node.product_id}-${index}`}
          node={node}
          alternativeChoices={alternativeChoices}
          onAlternativeChange={onAlternativeChange}
          customDesignNeeded={customDesignNeeded}
          onCustomDesignChange={onCustomDesignChange}
        />
      ))}
    </div>
  );
}

function BomNode({
  node,
  alternativeChoices,
  onAlternativeChange,
  customDesignNeeded,
  onCustomDesignChange,
}: {
  node: BomItem;
  alternativeChoices: Record<number, number>;
  onAlternativeChange: (bomItemId: number, productId: number) => void;
  customDesignNeeded: Record<number, boolean>;
  onCustomDesignChange: (bomItemId: number, needed: boolean) => void;
}) {
  const productName = node.product?.name ?? `محصول #${node.product_id}`;
  const selectedProductId =
    node.id != null ? alternativeChoices[node.id] ?? node.product_id : null;
  const alternativeOptions = [
    { value: node.product_id, label: `${productName} (پیش‌فرض)` },
    ...(node.alternatives ?? []).map((alt) => ({
      value: alt.product_id,
      label: alt.product?.name ?? `محصول #${alt.product_id}`,
    })),
  ];

  return (
    <div className="space-y-3">
      {node.change_type === "alternative" && node.id != null && (
        <FormField label={`جایگزین برای ${productName}`}>
          <Select
            instanceId={`bom-alternative-${node.id}`}
            options={alternativeOptions}
            value={
              alternativeOptions.find((o) => o.value === selectedProductId) ??
              null
            }
            onChange={(opt) =>
              opt && onAlternativeChange(node.id as number, Number(opt.value))
            }
          />
        </FormField>
      )}

      {node.change_type === "custom_design" && node.id != null && (
        <Toggle
          checked={customDesignNeeded[node.id] ?? false}
          onChange={(needed) => onCustomDesignChange(node.id as number, needed)}
          label={`طراحی اختصاصی برای ${productName}`}
        />
      )}

      {node.children?.length ? (
        <div className="space-y-3 border-r border-gray-100 pr-4">
          {node.children.map((child, index) => (
            <BomNode
              key={child.id ?? `${child.product_id}-${index}`}
              node={child}
              alternativeChoices={alternativeChoices}
              onAlternativeChange={onAlternativeChange}
              customDesignNeeded={customDesignNeeded}
              onCustomDesignChange={onCustomDesignChange}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
