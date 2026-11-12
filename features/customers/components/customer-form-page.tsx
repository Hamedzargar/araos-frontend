"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import {
  customerFormSchema,
  CustomerFormValues,
  CUSTOMER_STEPS,
} from "../schemas/customer.schema";
import {
  CUSTOMER_QUERY_KEYS,
  useCustomer,
  useCustomerMutations,
  useCustomerRejectionReasons,
} from "../hooks/use-customers";
import { CustomerBasicStep } from "./steps/customer-basic-step";
import { CustomerAddressesStep } from "./steps/customer-addresses-step";
import { CustomerRelationsStep } from "./steps/customer-relations-step";

const STEP_FIELDS: (keyof CustomerFormValues)[][] = [
  ["legal_name", "trade_name", "industry", "national_id", "sepidar_code"],
  ["addresses"],
  ["relations"],
];

export function CustomerFormPage({ customerId }: { customerId?: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = typeof customerId === "number";
  const { data: customer, isLoading } = useCustomer(customerId ?? 0);
  const { create, update, rejectCustomer } = useCustomerMutations();
  const { data: rejectionReasons } = useCustomerRejectionReasons();
  const [current, setCurrent] = useState(0);
  const [successOpen, setSuccessOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      legal_name: "",
      organization_work_area: "",
      national_id: "",
      sepidar_code: "",
      trade_name: "",
      industry: undefined,
      economic_code: "",
      number_of_employees: undefined,
      is_verified: false,
      addresses: [],
      relations: [],
    },
  });
  const { handleSubmit, trigger, reset } = form;

  useEffect(() => {
    if (!customer) return;
    reset({
      legal_name: customer.legal_name ?? "",
      organization_work_area: customer.organization_work_area ?? "",
      national_id: customer.national_id ?? "",
      sepidar_code: customer.sepidar_code ?? "",
      trade_name: customer.trade_name ?? "",
      industry: customer.industry ?? undefined,
      economic_code: customer.economic_code ?? "",
      number_of_employees: customer.number_of_employees ?? undefined,
      is_verified: customer.is_verified ?? false,
      addresses: (customer.addresses ?? []).map((a) => ({
        ...a,
        state_id: a.state_id ?? 0,
        city_id: a.city_id ?? 0,
        postal_code: a.postal_code ?? "",
        phone_number: a.phone_number ?? "",
      })),
      relations: (customer.customer_users ?? customer.relations ?? []).map((r) => ({
        ...r,
        phone: r.phone ?? "",
        email: r.email ?? "",
        organizational_unit: r.organizational_unit ?? "",
        organizational_position: r.organizational_position ?? "",
        relationship_description: r.relationship_description ?? "",
      })),
    });
  }, [customer, reset]);

  const next = async () => {
    const ok = await trigger(STEP_FIELDS[current]);
    if (ok) {
      setCurrent((c) => Math.min(c + 1, CUSTOMER_STEPS.length - 1));
    } else {
      toast.error("لطفا تمام فیلدهای ضروری این مرحله را تکمیل کنید");
    }
  };
  const prev = () => setCurrent((c) => Math.max(c - 1, 0));

  const onSubmit = handleSubmit((values) => {
    const onSuccess = () => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_QUERY_KEYS.all });
      toast.success("مشتری ذخیره شد");
      if (isEdit) router.push("/dashboard/crm/customers");
      else setSuccessOpen(true);
    };
    const onError = () => toast.error("خطا در ذخیره مشتری");

    if (isEdit) {
      // First update approves the customer (ثبت شرکت → تایید شده).
      update.mutate(
        { id: customerId!, payload: { ...values, is_verified: true } },
        { onSuccess, onError }
      );
    } else {
      create.mutate(values, { onSuccess, onError });
    }
  });

  const onReject = (reasonId: number, notes: string) => {
    if (!isEdit) return;
    rejectCustomer.mutate(
      {
        id: customerId!,
        payload: { rejection_reason_id: reasonId, rejection_notes: notes || null },
      },
      {
        onSuccess: () => {
          toast.success("شرکت رد شد");
          setRejectOpen(false);
          router.push("/dashboard/crm/customers");
        },
        onError: () => toast.error("خطا در رد شرکت"),
      }
    );
  };

  if (isEdit && isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  const isLast = current === CUSTOMER_STEPS.length - 1;
  const isPending = create.isPending || update.isPending;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={isEdit ? "ویرایش مشتری" : "اضافه کردن مشتری"}
        description="اطلاعات پایه، آدرس‌ها و روابط مشتری"
      />

      <ol className="flex flex-wrap items-center gap-2">
        {CUSTOMER_STEPS.map((label, i) => {
          const active = i === current;
          const done = i < current;
          return (
            <li key={label} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => i < current && setCurrent(i)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-main-600 text-white"
                    : done
                      ? "cursor-pointer bg-main-100 text-main-700 hover:bg-main-200"
                      : "bg-gray-100 text-gray-500"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                    active
                      ? "bg-white/25"
                      : done
                        ? "bg-main-600 text-white"
                        : "bg-gray-300 text-gray-600"
                  )}
                >
                  {done ? "✓" : i + 1}
                </span>
                {label}
              </button>
              {i < CUSTOMER_STEPS.length - 1 && (
                <span className="h-px w-4 bg-gray-300" />
              )}
            </li>
          );
        })}
      </ol>

      <div className="rounded-xl border border-gray-200 p-6">
        {current === 0 && <CustomerBasicStep formMethods={form} />}
        {current === 1 && <CustomerAddressesStep formMethods={form} />}
        {current === 2 && <CustomerRelationsStep formMethods={form} />}
      </div>

      <div
        className={cn(
          "flex items-center",
          current === 0 ? "justify-end" : "justify-between"
        )}
      >
        {current > 0 && (
          <Button variant="ghost" onClick={prev}>
            <ChevronRight className="h-4 w-4" />
            مرحله قبل
          </Button>
        )}
        <div className="flex items-center gap-2">
          {isEdit && (
            <Button variant="danger" onClick={() => setRejectOpen(true)}>
              رد شرکت
            </Button>
          )}
          {isLast ? (
            <Button variant="primary" onClick={onSubmit} disabled={isPending}>
              {isPending ? "در حال ذخیره..." : "ذخیره"}
            </Button>
          ) : (
            <Button variant="primary" onClick={next}>
              مرحله بعد
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <Modal
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
        title="مشتری با موفقیت اضافه شد"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            مشتری با موفقیت به سیستم اضافه شد.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              className="border border-gray-300"
              onClick={() => {
                setSuccessOpen(false);
                reset();
                setCurrent(0);
              }}
            >
              افزودن مشتری دیگر
            </Button>
            <Button
              variant="primary"
              onClick={() => router.push("/dashboard/crm/customers")}
            >
              بازگشت به لیست مشتریان
            </Button>
          </div>
        </div>
      </Modal>

      <RejectionModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="رد شرکت"
        reasons={rejectionReasons ?? []}
        onSubmit={onReject}
        isLoading={rejectCustomer.isPending}
      />
    </div>
  );
}
