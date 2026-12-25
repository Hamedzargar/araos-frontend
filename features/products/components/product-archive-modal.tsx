"use client";

// features/products/components/product-archive-modal.tsx
import { Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useProductBundleUsage } from "../hooks/use-products";
import type { Product, ProductBundleRole } from "../types/product.types";

const ROLE_LABELS: Record<ProductBundleRole, string> = {
  main: "اصلی",
  alternative: "جایگزین",
  branding: "برندینگ",
};

interface ProductArchiveModalProps {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  onConfirm: () => void;
  isPending?: boolean;
}

export function ProductArchiveModal({
  open,
  onClose,
  product,
  onConfirm,
  isPending = false,
}: ProductArchiveModalProps) {
  const {
    data: usage = [],
    isLoading,
    isError,
  } = useProductBundleUsage(product?.id ?? 0, open && !!product);
  const hasUsage = usage.length > 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="بایگانی کالا"
      description={product?.name}
    >
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-main-500" />
          </div>
        ) : isError ? (
          <Alert tone="danger" title="خطا در بررسی استفاده کالا">
            امکان بررسی محصولات استفاده‌کننده از این کالا وجود ندارد. دوباره
            تلاش کنید.
          </Alert>
        ) : hasUsage ? (
          <>
            <Alert tone="warning" title="این کالا در محصولات زیر استفاده شده است">
              با بایگانی این کالا، محصولات زیر نیز بایگانی می‌شوند.
            </Alert>
            <ul className="space-y-2">
              {usage.map((bundle) => (
                <li
                  key={bundle.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                >
                  <span className="font-medium text-gray-900">
                    {bundle.name}
                  </span>
                  <span className="flex flex-wrap gap-1">
                    {bundle.roles.map((role) => (
                      <Badge key={role} tone="amber">
                        {ROLE_LABELS[role] ?? role}
                      </Badge>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm text-gray-600">
            آیا از بایگانی این کالا اطمینان دارید؟
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
          <Button variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button
            variant="primary"
            onClick={onConfirm}
            disabled={isLoading || isError || isPending}
          >
            {isPending ? "در حال بایگانی..." : "تایید بایگانی"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
