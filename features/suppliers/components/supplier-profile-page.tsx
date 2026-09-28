"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Pencil, Plus, Search } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useDebouncedValue } from "@/features/data-table";
import { useBundleProductOptions } from "@/features/bundles/hooks/use-bundles";
import { cn } from "@/lib/utils";
import {
  useSupplierDetail,
  useSupplierGoods,
  useSupplierGoodsMutations,
} from "../hooks/use-suppliers";
import { SupplierStatusBadge } from "./supplier-status-badge";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

function InfoRow({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-2 text-sm last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value || "—"}</span>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200 p-5">
      <h3 className="mb-3 text-base font-semibold text-gray-900">{title}</h3>
      <div>{children}</div>
    </div>
  );
}

export function SupplierProfilePage({ supplierId }: { supplierId: number }) {
  const { data: supplier, isLoading } = useSupplierDetail(supplierId);
  const { data: goods, isLoading: goodsLoading } = useSupplierGoods(supplierId);
  const { attachGoods, setInquiryPreference } = useSupplierGoodsMutations();

  const [addOpen, setAddOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const searchQuery = useDebouncedValue(searchTerm, 400);
  const { data: productsData, isLoading: productsLoading } = useBundleProductOptions(
    { search: searchQuery || undefined, per_page: 20 },
    addOpen
  );
  const searchedProducts = productsData?.data ?? [];

  const [toggleTarget, setToggleTarget] = useState<{
    productId: number;
    name: string;
    enabled: boolean;
  } | null>(null);

  const openAdd = () => {
    setSelected([]);
    setSearchTerm("");
    setAddOpen(true);
  };

  const toggleSelected = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const confirmAdd = () => {
    if (selected.length === 0) return;
    attachGoods.mutate(
      { id: supplierId, goodsIds: selected },
      {
        onSuccess: () => {
          toast.success("کالاها به تأمین‌کننده متصل شدند");
          setAddOpen(false);
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      }
    );
  };

  const confirmToggle = () => {
    if (!toggleTarget) return;
    setInquiryPreference.mutate(
      {
        productId: toggleTarget.productId,
        supplierId,
        inquiriesEnabled: !toggleTarget.enabled,
      },
      {
        onSuccess: () => {
          toast.success(
            toggleTarget.enabled
              ? "استعلام برای این کالا غیرفعال شد"
              : "استعلام برای این کالا فعال شد"
          );
          setToggleTarget(null);
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!supplier) return null;

  const isLegal = supplier.nature === "legal";
  const workAreas = supplier.work_areas ?? [];
  const goodsList = goods ?? [];

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={supplier.company_name || supplier.supplier_name || supplier.name || "پروفایل تأمین‌کننده"}
        description="مشاهده اطلاعات کامل تأمین‌کننده، کالاهای متصل و وضعیت استعلام"
      >
        <SupplierStatusBadge status={supplier.status} />
        <Link
          href={`/dashboard/suppliers/${supplierId}/edit`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          <Pencil className="h-4 w-4" />
          ویرایش
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="اطلاعات هویتی">
          <InfoRow label="ماهیت تأمین‌کننده" value={isLegal ? "حقوقی" : "حقیقی"} />
          {isLegal ? (
            <>
              <InfoRow label="نام شرکت" value={supplier.company_name} />
              <InfoRow label="شماره ثبت" value={supplier.registration_number} />
              <InfoRow label="شناسه ملی" value={supplier.national_id} />
              <InfoRow label="کد اقتصادی" value={supplier.economic_code} />
            </>
          ) : (
            <>
              <InfoRow label="نام تأمین‌کننده" value={supplier.supplier_name} />
              <InfoRow label="کد ملی" value={supplier.national_code} />
            </>
          )}
        </Card>

        <Card title="اطلاعات تماس و موقعیت">
          <InfoRow label="آدرس دفتر مرکزی" value={supplier.head_office_address} />
          <InfoRow label="آدرس انبار / کارگاه" value={supplier.warehouse_address} />
          <InfoRow label="تلفن ثابت" value={supplier.landline} />
          <InfoRow label="تلفن ثابت دوم" value={supplier.second_landline} />
          <InfoRow label="تلفن همراه" value={supplier.mobile} />
          <InfoRow label="نام مدیرعامل" value={supplier.manager_name} />
          <InfoRow label="شماره تماس مدیرعامل" value={supplier.manager_mobile} />
          <InfoRow label="نام رابط فروش" value={supplier.sales_contact_name} />
          <InfoRow label="شماره تماس رابط" value={supplier.sales_contact_mobile} />
          <InfoRow
            label="کارشناس تأمین"
            value={supplier.supplier_marketer_id ? `#${supplier.supplier_marketer_id}` : undefined}
          />
        </Card>

        <Card title="اطلاعات مالی و حسابداری">
          <InfoRow label="نام مدیر مالی" value={supplier.financial_manager_name} />
          <InfoRow label="شماره تماس مدیر مالی" value={supplier.financial_manager_mobile} />
          <InfoRow label="نام صاحب حساب" value={supplier.account_holder} />
          <InfoRow label="شماره حساب" value={supplier.account_number} />
          <InfoRow label="شماره کارت" value={supplier.card_number} />
          <InfoRow label="شماره شبا" value={supplier.sheba_number} />
          <InfoRow
            label="وضعیت ارزش افزوده"
            value={supplier.vat_status === "yes" ? "دارد" : "ندارد"}
          />
        </Card>

        <Card title="حوزه‌های کاری">
          {workAreas.length === 0 ? (
            <p className="text-xs text-gray-400">حوزه کاری ثبت نشده است.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {workAreas.map((area) => (
                <Badge key={area.id} tone="blue">
                  {area.name}
                </Badge>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="rounded-xl border border-gray-200">
        <div className="flex items-center justify-between px-4 py-3">
          <h3 className="text-sm font-semibold text-gray-900">کالاهای متصل</h3>
          <Button type="button" variant="primary" size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            افزودن کالا
          </Button>
        </div>

        <div className="border-t border-gray-100">
          {goodsLoading ? (
            <p className="px-4 py-6 text-center text-xs text-gray-400">در حال بارگذاری...</p>
          ) : goodsList.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-gray-400">
              کالایی به این تأمین‌کننده متصل نشده است.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {goodsList.map((product) => {
                const pivot =
                  product.suppliers?.find((s) => s.id === supplierId) ??
                  product.suppliers?.[0];
                const enabled = pivot?.inquiries_enabled ?? false;
                return (
                  <div
                    key={product.id}
                    className="flex flex-wrap items-center gap-3 px-4 py-3"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {product.display_name ?? product.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {product.sku ? <>کد کالا: {product.sku} </> : null}
                        {product.category?.name ? <>● {product.category.name}</> : null}
                      </p>
                    </div>
                    <Badge tone={enabled ? "green" : "gray"}>
                      {enabled ? "استعلام فعال" : "استعلام غیرفعال"}
                    </Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "border",
                        enabled
                          ? "border-red-200 text-red-600"
                          : "border-green-200 text-green-700"
                      )}
                      onClick={() =>
                        setToggleTarget({
                          productId: product.id,
                          name: product.name,
                          enabled,
                        })
                      }
                    >
                      {enabled ? "غیرفعال‌سازی استعلام" : "فعال‌سازی استعلام"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add goods modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="افزودن کالا به تأمین‌کننده"
        size="lg"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="جستجو در کالاها..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="max-h-72 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200">
            {productsLoading ? (
              <p className="px-4 py-6 text-center text-xs text-gray-400">در حال بارگذاری...</p>
            ) : searchedProducts.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-gray-400">کالایی یافت نشد.</p>
            ) : (
              searchedProducts.map((product) => {
                const id = Number(product.id);
                const checked = selected.includes(id);
                return (
                  <div key={id} className="flex items-center gap-3 px-4 py-3">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{product.name}</p>
                      {product.sku ? (
                        <p className="text-xs text-gray-500">{product.sku}</p>
                      ) : null}
                    </div>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSelected(id)}
                      className="h-4 w-4 rounded border-gray-300 text-main-600 focus:ring-main-500"
                      aria-label={`انتخاب ${product.name}`}
                    />
                  </div>
                );
              })
            )}
          </div>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button type="button" variant="ghost" onClick={() => setAddOpen(false)}>
              انصراف
            </Button>
            <Button
              type="button"
              onClick={confirmAdd}
              disabled={selected.length === 0 || attachGoods.isPending}
            >
              {attachGoods.isPending ? "در حال ثبت..." : "افزودن کالاها"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Toggle inquiries_enabled confirm modal */}
      <Modal
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        title={toggleTarget?.enabled ? "غیرفعال‌سازی استعلام" : "فعال‌سازی استعلام"}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-700">
            {toggleTarget?.enabled
              ? `آیا از غیرفعال‌سازی استعلام برای کالای «${toggleTarget?.name}» اطمینان دارید؟`
              : `آیا از فعال‌سازی استعلام برای کالای «${toggleTarget?.name}» اطمینان دارید؟`}
          </p>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button type="button" variant="ghost" onClick={() => setToggleTarget(null)}>
              انصراف
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={confirmToggle}
              disabled={setInquiryPreference.isPending}
            >
              {setInquiryPreference.isPending ? "در حال ثبت..." : "تایید"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
