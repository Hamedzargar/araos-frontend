"use client";

import { useState } from "react";
import { Loader2, Plus, Search } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/ui/info-row";
import { Input } from "@/components/ui/input";
import { LinkButton } from "@/components/ui/link-button";
import { Modal } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
import { SectionCard } from "@/components/ui/section-card";
import { Tabs } from "@/components/ui/tabs";
import { useDebouncedValue } from "@/features/data-table";
import {
  canEditSupplierRecord,
  canManageSupplierInquiryPreference,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { useBundleProductOptions } from "@/features/bundles/hooks/use-bundles";
import { QuoteHistoryModal } from "@/features/inquiries/components/quote-history-modal";
import type { Product } from "@/features/products/types/product.types";
import { cn } from "@/lib/utils";
import { DOCUMENT_KIND_LABELS } from "../schemas/supplier.schema";
import type { Supplier } from "../types/supplier.types";
import {
  useSupplierDetail,
  useSupplierGoods,
  useSupplierGoodsMutations,
} from "../hooks/use-suppliers";
import {
  SupplierOverviewCards,
  SUPPLIER_PERFORMANCE,
  performanceTone,
  supplierDisplayName,
} from "./supplier-overview-cards";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

const SUPPLIER_TABS = [
  { key: "identity", label: "اطلاعات هویتی" },
  { key: "contact", label: "اطلاعات تماس" },
  { key: "financial", label: "اطلاعات مالی" },
  { key: "products", label: "کالاهای متصل" },
  { key: "evaluation", label: "شاخص‌های ارزیابی" },
  { key: "documents", label: "مدارک" },
] as const;

type SupplierTabKey = (typeof SUPPLIER_TABS)[number]["key"];

const DOCUMENT_KINDS = ["official_newspaper", "vat_cert", "contract"] as const;

function IdentityTab({ supplier }: { supplier: Supplier }) {
  const isLegal = supplier.nature === "legal";
  const categories = supplier.categories ?? [];
  const workAreas = supplier.work_areas ?? [];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard title="اطلاعات هویتی">
        <InfoRow label="ماهیت تأمین‌کننده" value={isLegal ? "حقوقی" : "حقیقی"} />
        <InfoRow label="کد سپیدار" value={supplier.supplier_sepidar_code} />
        {isLegal ? (
          <>
            <InfoRow label="نام تامین‌کننده (حقوقی)" value={supplier.legal_name} />
            <InfoRow label="شماره ثبت" value={supplier.registration_number} />
            <InfoRow label="شناسه ملی" value={supplier.national_id} />
          </>
        ) : (
          <>
            <InfoRow label="نام تامین‌کننده (حقیقی)" value={supplier.supplier_name} />
            <InfoRow label="کد ملی" value={supplier.national_code} />
          </>
        )}
        <InfoRow label="کد اقتصادی" value={supplier.economic_code} />
      </SectionCard>

      <SectionCard title="دسته‌بندی و حوزه کاری">
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-gray-500">دسته‌بندی</p>
            {categories.length === 0 ? (
              <p className="text-xs text-gray-400">دسته‌بندی ثبت نشده است.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Badge key={category.id} tone="indigo">
                    {category.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-gray-500">حوزه کاری</p>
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
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

function ContactTab({ supplier }: { supplier: Supplier }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard title="اطلاعات تماس و موقعیت">
        <InfoRow label="نام و نام خانوادگی رابط" value={supplier.contact_name} />
        <InfoRow label="شماره همراه رابط" value={supplier.contact_mobile} />
        <InfoRow label="آدرس مرکزی شرکت" value={supplier.head_office_address} />
        <InfoRow label="آدرس انبار یا کارگاه" value={supplier.warehouse_address} />
        <InfoRow label="تلفن ثابت" value={supplier.landline} />
        <InfoRow label="ایمیل" value={supplier.email} />
        <InfoRow
          label="کارشناس تامین"
          value={
            supplier.assigned_admin?.full_name ??
            (supplier.assigned_admin_id
              ? `#${supplier.assigned_admin_id}`
              : undefined)
          }
        />
      </SectionCard>

      <SectionCard title="شماره‌های رابط">
        {(supplier.phones ?? []).length === 0 ? (
          <p className="py-6 text-center text-xs text-gray-400">
            شماره‌ای ثبت نشده است.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {(supplier.phones ?? []).map((phone) => (
              <div
                key={phone.id ?? `${phone.type}-${phone.number}`}
                className="flex flex-wrap items-center gap-3 py-3"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900" dir="ltr">
                    {phone.number}
                    {phone.extension ? ` - ${phone.extension}` : ""}
                  </p>
                  <p className="text-xs text-gray-500">
                    {phone.type === "phone" ? "همراه" : "ثابت"}
                    {phone.label ? ` ● ${phone.label}` : ""}
                  </p>
                </div>
                {phone.is_default && <Badge tone="green">پیش‌فرض</Badge>}
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function FinancialTab({ supplier }: { supplier: Supplier }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard title="اطلاعات مالی و حسابداری">
        <InfoRow label="نام مسئول حسابداری" value={supplier.financial_manager_name} />
        <InfoRow label="شماره مسئول حسابداری" value={supplier.financial_manager_mobile} />
      </SectionCard>

      <SectionCard title="حساب‌های بانکی">
        {(supplier.bank_accounts ?? []).length === 0 ? (
          <p className="py-6 text-center text-xs text-gray-400">
            حسابی ثبت نشده است.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {(supplier.bank_accounts ?? []).map((account) => (
              <div
                key={account.id ?? account.account_number}
                className="flex flex-wrap items-center gap-3 py-3"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {account.bank_name}
                    {account.account_holder ? ` - ${account.account_holder}` : ""}
                  </p>
                  <p className="text-xs text-gray-500" dir="ltr">
                    {account.account_number}
                    {account.card_number ? ` ● ${account.card_number}` : ""}
                    {account.sheba_number ? ` ● ${account.sheba_number}` : ""}
                  </p>
                </div>
                {account.is_default && <Badge tone="green">پیش‌فرض</Badge>}
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function EvaluationTab() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard title="شاخص‌های ارزیابی">
        <div className="space-y-4">
          {SUPPLIER_PERFORMANCE.map((metric) => (
            <div key={metric.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">{metric.label}</span>
                <span className="font-semibold text-gray-900">
                  {metric.value.toLocaleString("fa-IR")}٪
                </span>
              </div>
              <Progress value={metric.value} tone={performanceTone(metric.value)} />
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="جزئیات ارزیابی">
        <InfoRow label="آخرین بازنگری" value="۱۴۰۵/۰۲/۱۲" />
        <InfoRow label="سفارش‌های تکمیل‌شده" value="۱۲۰" />
        <InfoRow label="نرخ مرجوعی" value="۲٪" />
        <InfoRow label="میانگین زمان پاسخگویی" value="۳ روز" />
      </SectionCard>
    </div>
  );
}

function DocumentsTab({ supplier }: { supplier: Supplier }) {
  const documents = supplier.documents ?? [];

  return (
    <SectionCard title="مدارک">
      {DOCUMENT_KINDS.map((kind) => {
        const doc = documents.find((d) => d.kind === kind);
        return (
          <div
            key={kind}
            className="flex items-center justify-between gap-4 border-b border-gray-100 py-3 text-sm last:border-0"
          >
            <span className="text-gray-500">{DOCUMENT_KIND_LABELS[kind]}</span>
            {doc?.url ? (
              <a
                href={doc.url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-main-600 hover:underline"
              >
                {doc.file_name || "مشاهده فایل"}
              </a>
            ) : (
              <span className="text-gray-400">ثبت نشده است</span>
            )}
          </div>
        );
      })}
    </SectionCard>
  );
}

interface ProductsTabProps {
  goods: Product[];
  isLoading: boolean;
  supplierId: number;
  supplierName?: string;
  onAdd: () => void;
  onToggle: (target: { productId: number; name: string; enabled: boolean }) => void;
  canToggleInquiry: (product: Product) => boolean;
}

function ProductsTab({
  goods,
  isLoading,
  supplierId,
  supplierName,
  onAdd,
  onToggle,
  canToggleInquiry,
}: ProductsTabProps) {
  const [historyProduct, setHistoryProduct] = useState<Product | null>(null);

  return (
    <div className="rounded-xl border border-gray-200">
      <div className="flex items-center justify-between px-4 py-3">
        <h3 className="text-sm font-semibold text-gray-900">کالاهای متصل</h3>
        <Button type="button" variant="primary" size="sm" onClick={onAdd}>
          <Plus className="h-4 w-4" />
          افزودن کالا
        </Button>
      </div>

      <div className="border-t border-gray-100">
        {isLoading ? (
          <p className="px-4 py-6 text-center text-xs text-gray-400">در حال بارگذاری...</p>
        ) : goods.length === 0 ? (
          <p className="px-4 py-6 text-center text-xs text-gray-400">
            کالایی به این تأمین‌کننده متصل نشده است.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {goods.map((product) => {
              const pivot =
                product.suppliers?.find((s) => s.id === supplierId) ??
                product.suppliers?.[0];
              const enabled = pivot?.inquiries_enabled ?? false;
              return (
                <div key={product.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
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
                    {enabled ? "قیمت‌گذاری خرید فعال" : "قیمت‌گذاری خرید غیرفعال"}
                  </Badge>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setHistoryProduct(product)}
                  >
                    تاریخچه قیمت
                  </Button>
                  {canToggleInquiry(product) && (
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
                        onToggle({ productId: product.id, name: product.name, enabled })
                      }
                    >
                      {enabled ? "غیرفعال‌سازی قیمت‌گذاری خرید" : "فعال‌سازی قیمت‌گذاری خرید"}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {historyProduct && (
        <QuoteHistoryModal
          open={Boolean(historyProduct)}
          onClose={() => setHistoryProduct(null)}
          supplierId={supplierId}
          productId={historyProduct.id}
          supplierName={supplierName}
          productName={historyProduct.display_name ?? historyProduct.name}
        />
      )}
    </div>
  );
}

export function SupplierProfilePage({ supplierId }: { supplierId: number }) {
  const { data: supplier, isLoading } = useSupplierDetail(supplierId);
  const { data: goods, isLoading: goodsLoading } = useSupplierGoods(supplierId);
  const { attachGoods, setInquiryPreference } = useSupplierGoodsMutations();
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();

  const [tab, setTab] = useState<SupplierTabKey>("identity");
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
              ? "قیمت‌گذاری خرید برای این کالا غیرفعال شد"
              : "قیمت‌گذاری خرید برای این کالا فعال شد"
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

  const goodsList = goods ?? [];
  const canEdit = canEditSupplierRecord(
    permissions,
    supplier,
    admin?.id ?? null
  );
  const isPending = supplier.status === "pending_approval";

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={supplierDisplayName(supplier)}
        description="مشاهده اطلاعات کامل تأمین‌کننده، کالاهای متصل و شاخص‌های عملکرد"
      >
        {canEdit && !isPending && !supplier.is_profile_completed && (
          <LinkButton
            href={`/dashboard/suppliers/${supplier.id}/complete`}
            variant="primary"
          >
            تکمیل پروفایل
          </LinkButton>
        )}
        {canEdit && !isPending && (
          <LinkButton
            href={`/dashboard/suppliers/${supplier.id}/edit`}
            variant="outline"
          >
            ویرایش
          </LinkButton>
        )}
      </PageHeader>

      <SupplierOverviewCards
        supplier={supplier}
        connectedProductsCount={goodsLoading ? null : goodsList.length}
      />

      {supplier.status === "rejected" &&
        (supplier.rejection_reason_title || supplier.rejection_notes) && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-800">
              دلیل رد تأمین‌کننده
            </p>
            {supplier.rejection_reason_title && (
              <p className="mt-1 text-sm font-medium text-red-700">
                {supplier.rejection_reason_title}
              </p>
            )}
            {supplier.rejection_notes && (
              <p className="mt-1 text-xs text-red-600">
                {supplier.rejection_notes}
              </p>
            )}
          </div>
        )}

      <Tabs items={SUPPLIER_TABS} value={tab} onChange={setTab} />

      {tab === "identity" && <IdentityTab supplier={supplier} />}
      {tab === "contact" && <ContactTab supplier={supplier} />}
      {tab === "financial" && <FinancialTab supplier={supplier} />}
      {tab === "products" && (
        <ProductsTab
          goods={goodsList}
          isLoading={goodsLoading}
          supplierId={supplierId}
          supplierName={supplierDisplayName(supplier)}
          onAdd={openAdd}
          onToggle={setToggleTarget}
          canToggleInquiry={(product) =>
            canManageSupplierInquiryPreference(permissions, product)
          }
        />
      )}
      {tab === "evaluation" && <EvaluationTab />}
      {tab === "documents" && <DocumentsTab supplier={supplier} />}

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
        title={toggleTarget?.enabled ? "غیرفعال‌سازی قیمت‌گذاری خرید" : "فعال‌سازی قیمت‌گذاری خرید"}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-700">
            {toggleTarget?.enabled
              ? `آیا از غیرفعال‌سازی قیمت‌گذاری خرید برای کالای «${toggleTarget?.name}» اطمینان دارید؟`
              : `آیا از فعال‌سازی قیمت‌گذاری خرید برای کالای «${toggleTarget?.name}» اطمینان دارید؟`}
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
