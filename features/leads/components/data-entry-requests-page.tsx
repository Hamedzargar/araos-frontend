"use client";

import { useState } from "react";
import { Image as ImageIcon, Loader2, MoreVertical, XCircle } from "lucide-react";
import { toast } from "react-toastify";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { FormField } from "@/components/ui/form-field";
import { MediaImage } from "@/components/ui/media-image";
import { Modal } from "@/components/ui/modal";
import { AsyncSelect, Select, type SelectOption } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import {
  can,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { priceInquiryService } from "@/features/price-inquiries/services/price-inquiry.service";
import { DATA_ENTRY_STATUSES, enumLabel } from "@/lib/enums";
import {
  useDataEntryRequestMutations,
  useDataEntryRequests,
} from "../hooks/use-leads";
import type { DataEntryRequest } from "../types";

const STATUS_TONES: Record<string, "gray" | "blue" | "green" | "red" | "amber"> = {
  pending: "amber",
  in_progress: "blue",
  done: "green",
  cancelled: "red",
};

// sady: وضعیت‌های واقعی درخواست‌های ورود اطلاعات (کل / در انتظار / لغو شده)
const DATA_ENTRY_FILTER_STATUSES = [
  { value: "pending", label: "در انتظار" },
  { value: "cancelled", label: "لغو شده" },
] as const;

// sady: گزینه کالا با کد کالا و عکس کوچک برای جست‌وجوی کلی
interface ProductOption extends SelectOption {
  value: number;
  label: string;
  sku?: string | null;
  image?: string | null;
}

function ProductOptionLabel(option: ProductOption) {
  return (
    <div className="flex items-center gap-2">
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-gray-200 bg-gray-100 text-gray-400">
        {option.image ? (
          <MediaImage
            src={option.image}
            alt={option.label}
            fill
            sizes="32px"
            className="object-cover"
          />
        ) : (
          <ImageIcon className="h-4 w-4" />
        )}
      </span>
      <span className="flex min-w-0 flex-col text-right">
        <span className="truncate text-sm text-gray-900">{option.label}</span>
        {option.sku && (
          <span className="truncate text-[11px] text-gray-500" dir="ltr">
            {option.sku}
          </span>
        )}
      </span>
    </div>
  );
}

export function DataEntryRequestsPage() {
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "data-entry-requests.manage");
  const { page, perPage, searchQuery, searchTerm, setSearchTerm } =
    useDataTableParams({ defaultSortBy: "id" });
  const [status, setStatus] = useState<string>("");
  const { data, isLoading } = useDataEntryRequests({
    page,
    per_page: perPage,
    search: searchQuery,
    status: status || undefined,
  });
  const { assignDataEntryRequest, cancelDataEntryRequest } =
    useDataEntryRequestMutations();

  const [assignTarget, setAssignTarget] = useState<DataEntryRequest | null>(null);
  const [productId, setProductId] = useState<number | null>(null);
  // sady: گزینه انتخاب‌شده برای نمایش عکس/کد کالا در AsyncSelect
  const [selectedProduct, setSelectedProduct] = useState<ProductOption | null>(null);
  // sady: پیش‌نمایش عکس آپلودشده درخواست با کلیک روی عکس کوچک
  const [photoPreview, setPhotoPreview] = useState<{
    url: string;
    name: string;
  } | null>(null);

  // sady: تا وقتی کاربر جست‌وجو نکرده (حداقل ۲ حرف) هیچ درخواستی به سرور زده نمی‌شود
  // و لیست کشویی خالی می‌ماند؛ جست‌وجو با نام/کد کالا و در نبود نتیجه با مدل انجام می‌شود
  const loadProductOptions = async (
    inputValue: string
  ): Promise<ProductOption[]> => {
    const term = inputValue.trim();
    if (term.length < 2) return [];
    const response = await priceInquiryService.getSaleProducts({
      search: term,
      per_page: 20,
    });
    return (response.data ?? []).map((product) => ({
      value: product.id,
      label: product.name,
      sku: product.sku ?? null,
      image: product.featured_image ?? null,
    }));
  };

  const rows = data?.data ?? [];
  const meta = data?.meta;

  const submitAssign = () => {
    if (!canManage) {
      toast.error("شما مجاز به انجام این عملیات نیستید");
      return;
    }
    if (!assignTarget || !productId) {
      toast.error("انتخاب کالا الزامی است");
      return;
    }
    assignDataEntryRequest.mutate(
      { id: assignTarget.id, productId },
      {
        onSuccess: () => {
          toast.success("کالا به درخواست متصل شد");
          setAssignTarget(null);
          setProductId(null);
          setSelectedProduct(null);
        },
        onError: () => toast.error("خطا در اتصال کالا"),
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="درخواست‌های ورود اطلاعات"
        description="مدیریت درخواست‌های ورود اطلاعات کالاهای سفارشی"
      />

      {/* sady: کارت‌های آمار به‌عنوان فیلتر وضعیت — کل / در انتظار / لغو شده */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="کل"
          value={meta?.total ?? 0}
          onClick={() => setStatus("")}
          active={status === ""}
        />
        <StatCard
          label="در انتظار"
          value={rows.filter((r) => r.status === "pending").length}
          tone="amber"
          onClick={() => setStatus("pending")}
          active={status === "pending"}
        />
        <StatCard
          label="لغو شده"
          value={rows.filter((r) => r.status === "cancelled").length}
          tone="red"
          onClick={() => setStatus("cancelled")}
          active={status === "cancelled"}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <DataTableSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="جست‌وجوی درخواست‌ها..."
          />
        </div>
        <Select
          instanceId="data-entry-status"
          isClearable
          placeholder="همه وضعیت‌ها"
          options={[...DATA_ENTRY_FILTER_STATUSES]}
          value={
            DATA_ENTRY_FILTER_STATUSES.find((o) => o.value === status) ?? null
          }
          onChange={(opt) => setStatus(opt?.value ?? "")}
        />
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : rows.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          درخواستی یافت نشد.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((request) => (
            <div
              key={request.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 p-4"
            >
              <div className="flex items-center gap-3">
                {/* sady: عکس کوچک آپلودشده کنار نام درخواست؛ کلیک روی آن عکس را باز می‌کند */}
                {request.photo_url && (
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoPreview({
                        url: request.photo_url as string,
                        name: request.name,
                      })
                    }
                    className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100 transition hover:opacity-90"
                    aria-label={`مشاهده تصویر ${request.name}`}
                  >
                    <MediaImage
                      src={request.photo_url}
                      alt={request.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </button>
                )}
                <div>
                  {/* sady: نام و تعداد در یک خط با جداکننده عمودی */}
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">
                      {request.name}
                    </p>
                    <span
                      className="h-4 w-px shrink-0 bg-gray-300"
                      aria-hidden="true"
                    />
                    <p className="whitespace-nowrap text-xs text-gray-500">
                      تعداد: {request.quantity}
                    </p>
                  </div>
                  {request.product?.name && (
                    <p className="mt-0.5 text-xs text-gray-500">
                      کالا: {request.product.name}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={STATUS_TONES[request.status] ?? "gray"}>
                  {enumLabel(DATA_ENTRY_STATUSES, request.status)}
                </Badge>
                {canManage &&
                  request.status !== "done" &&
                  request.status !== "cancelled" && (
                    <>
                      {/* sady: دکمه عریض‌تر اتصال کالا */}
                      <Button
                        variant="primary"
                        size="sm"
                        className="min-w-32 justify-center"
                        onClick={() => {
                          setAssignTarget(request);
                          setProductId(request.product?.id ?? null);
                          setSelectedProduct(
                            request.product
                              ? {
                                  value: request.product.id,
                                  label: request.product.name,
                                  sku: null,
                                  image: null,
                                }
                              : null
                          );
                        }}
                      >
                        اتصال کالا
                      </Button>
                      {/* sady: منوی سه‌نقطه با گزینه لغو */}
                      <DropdownMenu
                        align="end"
                        trigger={
                          <button
                            type="button"
                            className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50 hover:text-gray-700"
                            aria-label="عملیات"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        }
                      >
                        <DropdownMenuItem
                          icon={XCircle}
                          tone="danger"
                          disabled={cancelDataEntryRequest.isPending}
                          onClick={() =>
                            cancelDataEntryRequest.mutate(request.id, {
                              onSuccess: () => {
                                toast.success("درخواست لغو شد");
                                // sady: بعد از لغو، درخواست در بخش «لغو شده» نمایش داده می‌شود
                                setStatus("cancelled");
                              },
                              onError: () =>
                                toast.error("خطا در لغو درخواست"),
                            })
                          }
                        >
                          لغو
                        </DropdownMenuItem>
                      </DropdownMenu>
                    </>
                  )}
              </div>
            </div>
          ))}
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>
            صفحه {meta.current_page} از {meta.last_page}
          </span>
        </div>
      )}

      {/* sady: مودال نمایش عکس آپلودشده درخواست */}
      <Modal
        open={!!photoPreview}
        onClose={() => setPhotoPreview(null)}
        title={photoPreview?.name ?? "تصویر"}
        size="lg"
      >
        {photoPreview && (
          <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
            <MediaImage
              src={photoPreview.url}
              alt={photoPreview.name}
              fill
              sizes="448px"
              className="object-contain"
            />
          </div>
        )}
      </Modal>

      {canManage && (
        <Modal
          open={!!assignTarget}
          onClose={() => setAssignTarget(null)}
          title="اتصال کالا به درخواست"
          description={assignTarget?.name}
        >
          <div className="space-y-4">
            <FormField label="کالا *">
              {/* sady: جست‌وجوی کلی با نام یا کد کالا + عکس کوچک کنار هر گزینه */}
              <AsyncSelect<ProductOption>
                instanceId="data-entry-product"
                isClearable
                placeholder="جست‌وجو با نام یا کد کالا..."
                loadOptions={loadProductOptions}
                noOptionsMessage={(input) =>
                  input.trim().length < 2
                    ? "برای جست‌وجو حداقل ۲ حرف وارد کنید"
                    : "کالایی با این نام یا کد پیدا نشد"
                }
                value={selectedProduct}
                onChange={(opt) => {
                  setSelectedProduct(opt);
                  setProductId(opt ? Number(opt.value) : null);
                }}
                formatOptionLabel={ProductOptionLabel}
              />
            </FormField>
            {/* sady: نسبت عرض اتصال به انصراف ۲ به ۱ به نفع اتصال */}
            <div className="grid grid-cols-3 gap-2 border-t border-gray-200 pt-4">
              <Button
                variant="ghost"
                className="col-span-1 w-full"
                onClick={() => setAssignTarget(null)}
              >
                انصراف
              </Button>
              <Button
                variant="primary"
                className="col-span-2 w-full"
                onClick={submitAssign}
                disabled={assignDataEntryRequest.isPending}
              >
                اتصال
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
