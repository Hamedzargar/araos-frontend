"use client";

// features/price-inquiries/components/supply-price-inquiry-detail-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { ProductSpecsCard } from "@/components/ui/product-specs-card";
import { Tabs } from "@/components/ui/tabs";
import {
  getSupplyAccess,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { StepBanner } from "@/features/inquiries/components/step-banner";
import { isApiNotFound } from "@/lib/api-error";
import { usePriceInquiryRequest } from "../hooks/use-price-inquiries";
import { resolvePriceInquiryId } from "../types";
import { AssignPriceInquirySuppliers } from "./assign-price-inquiry-suppliers";
import { PriceInquiryPricing } from "./price-inquiry-pricing";
import { PriceInquiryStatusBadge } from "./price-inquiry-status-badge";

const TABS = [
  { key: "suppliers", label: "تعیین تامین‌کننده" },
  { key: "pricing", label: "قیمت‌گذاری" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const TAB_COPY: Record<
  TabKey,
  { banner: string; title: string; description: string }
> = {
  suppliers: {
    banner: "تعیین کردن تامین‌کننده",
    title: "انتخاب تامین‌کننده‌ها",
    description:
      "تامین‌کننده‌های کالا را از میان تامین‌کنندگان فعال و تاییدشده انتخاب کنید.",
  },
  pricing: {
    banner: "قیمت‌گذاری کالا",
    title: "اطلاعات و شرایط تامین",
    description:
      "قیمت تقریبی خرید، زمان آماده‌سازی تقریبی و محدودیت‌های هر تامین‌کننده را ثبت کنید.",
  },
};

/**
 * Supply-side detail for a 24h price-inquiry request. Mirrors the systematic
 * inquiry step pages: a suppliers step (تعیین تامین‌کننده) and a pricing step
 * (قیمت‌گذاری) with the price-inquiry-specific quote fields.
 */
export function SupplyPriceInquiryDetailPage({
  requestId,
}: {
  requestId: number;
}) {
  const router = useRouter();
  const { data: request, isLoading, error } = usePriceInquiryRequest(requestId);
  const { data: permissions, isLoading: permissionsLoading } = usePermissions();
  const { admin, isLoading: adminLoading } = useAdminAuth();
  const [tab, setTab] = useState<TabKey>("suppliers");

  const notFound = (
    <div className="w-full space-y-6">
      <PageHeader
        title="استعلام کالا"
        description="جزئیات درخواست استعلام کالا"
      >
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push("/dashboard/price-inquiries")}
        >
          <ArrowRight className="h-4 w-4" />
          بازگشت
        </Button>
      </PageHeader>
      <Alert tone="danger" title="درخواست استعلام کالا یافت نشد">
        درخواست مورد نظر وجود ندارد یا حذف شده است.
      </Alert>
    </div>
  );

  if (isLoading || permissionsLoading || adminLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (isApiNotFound(error)) return notFound;
  if (!request) return null;

  const resolvedRequestId = resolvePriceInquiryId(request);
  if (resolvedRequestId == null) return notFound;

  const access = getSupplyAccess(permissions);
  const shouldFilterQuotes = access.isOfficer && !access.isManager;
  const visibleQuotes = shouldFilterQuotes
    ? (request.quotes ?? []).filter(
        (quote) => quote.supplier?.assigned_admin?.id === admin?.id
      )
    : (request.quotes ?? []);
  const canAct =
    request.can_act ??
    (access.isManager
      ? false
      : access.isOfficer
        ? visibleQuotes.length > 0 && request.status !== "expired"
        : true);
  const visibleRequest = {
    ...request,
    quotes: visibleQuotes,
    can_act: canAct,
  };

  const copy = TAB_COPY[tab];

  return (
    <div className="w-full space-y-6">
      <StepBanner title={copy.banner} />

      <PageHeader title={copy.title} description={copy.description}>
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push("/dashboard/price-inquiries")}
        >
          <ArrowRight className="h-4 w-4" />
          بازگشت
        </Button>
      </PageHeader>

      <ProductSpecsCard product={request.product ?? null} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <InfoTile label="تعداد درخواستی" value={`${request.quantity} عدد`} />
        <InfoTile label="درخواست‌کننده" value={request.requester?.name} />
        <InfoTile
          label="نوع کالا"
          value={request.product?.product_type_label}
        />
        <InfoTile
          label="وضعیت"
          value={
            <PriceInquiryStatusBadge
              status={request.status}
              label={request.status_label}
            />
          }
        />
        <InfoTile label="انقضا" value={request.expires_at} />
      </div>

      {visibleRequest.can_act === false && (
        <Alert tone="warning" title="ثبت قیمت غیرفعال">
          امکان ثبت قیمت برای شما وجود ندارد.
        </Alert>
      )}

      {request.description && (
        <p className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs text-gray-700">
          {request.description}
        </p>
      )}

      <Tabs items={TABS} value={tab} onChange={setTab} />

      <div className={tab === "suppliers" ? "block" : "hidden"}>
        <AssignPriceInquirySuppliers
          request={visibleRequest}
          requestId={resolvedRequestId}
          onSaved={() => setTab("pricing")}
        />
      </div>

      <div className={tab === "pricing" ? "block" : "hidden"}>
        <PriceInquiryPricing
          request={visibleRequest}
          requestId={resolvedRequestId}
        />
      </div>
    </div>
  );
}
