"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { BundleIdentityHeader } from "@/components/layout/bundle-identity-header";
import { Badge } from "@/components/ui/badge";
import {
  canManageBundleRecord,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { BUNDLE_QUERY_KEYS, useBundle, useBundleMutations } from "../hooks/use-bundles";
import { BomItem } from "../types/bundle.types";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

function typeLabel(p?: { product_type?: string | null } | null | undefined) {
  return p?.product_type === "printed" ? "چاپی" : "غیر چاپی";
}

function ReadOnlyBom({ item, depth }: { item: BomItem; depth: number }) {
  return (
    <div>
      <div
        className="flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2"
        style={{ marginRight: depth * 16 }}
      >
        <span className="inline-flex rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
          {typeLabel(item.product)}
        </span>
        <span className="text-sm font-medium text-gray-900">
          {item.product?.name ?? `محصول #${item.product_id}`}
        </span>
        <span className="text-[11px] text-gray-400">
          {item.quantity} {item.uom ?? ""}
        </span>
        {item.is_changeable && (
          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-medium text-indigo-700">
            قابل تغییر: {item.change_type === "alternative" ? "جایگزین" : "اختصاصی"}
          </span>
        )}
        {item.alternatives && item.alternatives.length > 0 && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700">
            جایگزین: {item.alternatives.length}
          </span>
        )}
      </div>
      {(item.children ?? []).map((child) => (
        <div key={child.id ?? child.product_id} className="mt-2">
          <ReadOnlyBom item={child} depth={depth + 1} />
        </div>
      ))}
    </div>
  );
}

export function BundleDetail({ bundleId }: { bundleId: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { deleteBundle, recalculateBundle } = useBundleMutations();
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const { data: bundle, isLoading } = useBundle(bundleId);
  const canManage = canManageBundleRecord(
    permissions,
    bundle,
    admin?.id ?? null
  );

  const handleRecalculate = () => {
    if (!canManage) return;
    recalculateBundle.mutate(bundleId, {
      onSuccess: () => toast.success("باندل دوباره محاسبه شد"),
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  const handleDelete = () => {
    if (!canManage) return;
    if (confirm("آیا از حذف این باندل اطمینان دارید؟")) {
      deleteBundle.mutate(bundleId, {
        onSuccess: () => {
          toast.success("باندل حذف شد");
          queryClient.invalidateQueries({ queryKey: BUNDLE_QUERY_KEYS.all });
          router.push("/dashboard/bundles");
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!bundle) return null;

  const isSellable = bundle.is_sellable === true;

  return (
    <div className="w-full space-y-6">
      <PageHeader title="جزییات باندل" description="مشاهده جزییات باندل و قیمت‌گذاری">
        {canManage && (
          <>
            <Link
              href={`/dashboard/bundles/${bundleId}/edit`}
              className="inline-flex items-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
            >
              <Pencil className="h-4 w-4" />
              ویرایش
            </Link>
            <button
              type="button"
              onClick={handleRecalculate}
              disabled={recalculateBundle.isPending}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${recalculateBundle.isPending ? "animate-spin" : ""}`} />
              محاسبه مجدد
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              حذف
            </button>
          </>
        )}
      </PageHeader>

      <BundleIdentityHeader
        name={bundle.name}
        description={
          bundle.site_description ?? bundle.sale_description ?? bundle.brief_description
        }
        image={bundle.featured_image}
        badge={
          <Badge tone={isSellable ? "green" : "gray"}>
            {isSellable ? "قابل فروش" : "غیرقابل فروش"}
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500">قیمت باندل</p>
          <p className="mt-1 text-xl font-bold text-gray-900">
            {bundle.price != null ? Number(bundle.price).toLocaleString() : "—"}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500">وضعیت فروش</p>
          <p className="mt-1 text-xl font-bold">
            {bundle.is_sellable ? (
              <span className="text-green-600">قابل فروش</span>
            ) : (
              <span className="text-red-600">غیرقابل فروش</span>
            )}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500">نوع باندل</p>
          <p className="mt-1 text-sm font-medium text-gray-900">
            {bundle.bundle_type === "oem" ? "OEM" : bundle.bundle_type === "odm" ? "ODM" : "—"}
          </p>
        </div>
      </div>

      {/* BOM */}
      <div className="rounded-lg border border-gray-200 p-4">
        <h2 className="mb-3 text-base font-semibold text-gray-900">ساختار BOM</h2>
        {!bundle.bom?.length ? (
          <p className="text-sm text-gray-500">هیچ جزء BOM ثبت نشده است.</p>
        ) : (
          <div className="space-y-2">
            {bundle.bom.map((item) => (
              <ReadOnlyBom key={item.id ?? item.product_id} item={item} depth={0} />
            ))}
          </div>
        )}
      </div>

      {/* Brandings */}
      <div className="rounded-lg border border-gray-200 p-4">
        <h2 className="mb-3 text-base font-semibold text-gray-900">برندینگ</h2>
        {!bundle.brandings?.length ? (
          <p className="text-sm text-gray-500">هیچ برندینگی ثبت نشده است.</p>
        ) : (
          <ul className="space-y-2">
            {bundle.brandings.map((b) => (
              <li key={b.id ?? b.product_id} className="flex items-center gap-2 text-sm">
                <span className="font-medium text-gray-900">
                  {b.product?.name ?? `محصول #${b.product_id}`}
                </span>
                {b.width != null && (
                  <span className="text-gray-500">
                    {b.width} × {b.height} cm
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Price history */}
      <div className="rounded-lg border border-gray-200 p-4">
        <h2 className="mb-3 text-base font-semibold text-gray-900">تاریخچه قیمت</h2>
        {!bundle.price_history?.length ? (
          <p className="text-sm text-gray-500">تاریخچه‌ای ثبت نشده است.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-4 py-2">قیمت</th>
                  <th className="px-4 py-2">تاریخ</th>
                  <th className="px-4 py-2">دلیل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bundle.price_history.map((entry, i) => (
                  <tr key={entry.id ?? i}>
                    <td className="px-4 py-2 font-medium">{Number(entry.price).toLocaleString()}</td>
                    <td className="px-4 py-2 text-gray-500">{entry.created_at || "—"}</td>
                    <td className="px-4 py-2 text-gray-500">{entry.reason || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}