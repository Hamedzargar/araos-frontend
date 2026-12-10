"use client";

import { UseFormReturn } from "react-hook-form";
import { SupplierFormValues, SUPPLIER_NATURE_OPTIONS } from "../../schemas/supplier.schema";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn, sanitizeEmail } from "@/lib/utils";
import { Admin } from "@/features/users/types/user.types";

interface IdentityStepProps {
  formMethods: UseFormReturn<SupplierFormValues>;
  marketers: Admin[];
}

export function IdentityStep({ formMethods, marketers }: IdentityStepProps) {
  const { register, watch, setValue, setError, clearErrors, formState: { errors } } = formMethods;
  const isLegal = watch("nature") === "legal";

  const marketerOptions = marketers.map((admin) => ({
    value: admin.id,
    label: admin.full_name || sanitizeEmail(admin.email),
  }));
  const marketerId = watch("supplier_marketer_id");

  const chooseNature = (nature: "legal" | "natural") => {
    clearErrors([
      "company_name",
      "registration_number",
      "national_id",
      "economic_code",
      "supplier_name",
      "national_code",
    ]);
    setValue("nature", nature, { shouldDirty: true, shouldValidate: true });
  };

  const selectMarketer = (value: number | null) => {
    if (value == null) {
      setError("supplier_marketer_id", { type: "required", message: "کارشناس تأمین را انتخاب کنید" });
      setValue("supplier_marketer_id", null, { shouldDirty: true });
      return;
    }
    clearErrors("supplier_marketer_id");
    setValue("supplier_marketer_id", value, { shouldDirty: true, shouldValidate: true });
  };

  return (
    <div className="space-y-6">
      {/* Supplier Nature */}
      <div className="space-y-3">
        <p className="text-sm font-semibold text-gray-900">ماهیت تأمین‌کننده</p>
        <div className="flex flex-wrap gap-3">
          {SUPPLIER_NATURE_OPTIONS.map((opt) => {
            const active = watch("nature") === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => chooseNature(opt.value)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors",
                  active
                    ? "border-main-600 bg-main-50 text-main-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                )}
              >
                <span
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-full border",
                    active ? "border-main-600 bg-main-600" : "border-gray-300"
                  )}
                >
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Identity Information (conditional) */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-900">اطلاعات هویتی</h3>
        {isLegal ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="نام شرکت *" htmlFor="supplier-company-name" error={errors.company_name?.message}>
                <Input id="supplier-company-name" placeholder="نام شرکت ثبت‌شده" {...register("company_name")} />
              </FormField>
              <FormField label="شماره ثبت *" htmlFor="supplier-registration" error={errors.registration_number?.message}>
                <Input id="supplier-registration" dir="ltr" placeholder="مثلاً: ۴۹۵۰" {...register("registration_number")} />
              </FormField>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="شناسه ملی *" htmlFor="supplier-national-id" error={errors.national_id?.message}>
                <Input id="supplier-national-id" dir="ltr" placeholder="شناسه ملی شرکت" {...register("national_id")} />
              </FormField>
              <FormField label="کد اقتصادی *" htmlFor="supplier-economic-code" error={errors.economic_code?.message}>
                <Input id="supplier-economic-code" dir="ltr" placeholder="کد اقتصادی" {...register("economic_code")} />
              </FormField>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="نام تأمین‌کننده *" htmlFor="supplier-name" error={errors.supplier_name?.message}>
                <Input id="supplier-name" placeholder="مثال: چاپ آریا" {...register("supplier_name")} />
              </FormField>
              <FormField label="کد ملی *" htmlFor="supplier-national-code" error={errors.national_code?.message}>
                <Input id="supplier-national-code" dir="ltr" placeholder="مثال: ۳۳۴۴۵۵۶۶۷۷" {...register("national_code")} />
              </FormField>
            </div>
          </>
        )}
      </div>

      {/* Contact & Location */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-900">اطلاعات تماس و موقعیت</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="آدرس انبار / کارگاه" htmlFor="supplier-warehouse" error={errors.warehouse_address?.message}>
            <Input id="supplier-warehouse" placeholder="به‌منظور محاسبه‌ی لجستیک ورودی، پیک و تحویل کالا" {...register("warehouse_address")} />
          </FormField>
          <FormField label="آدرس دقیق دفتر مرکزی *" htmlFor="supplier-office" error={errors.head_office_address?.message}>
            <Input id="supplier-office" placeholder="استان، شهر، منطقه، خیابان، پلاک، واحد و کدپستی" {...register("head_office_address")} />
          </FormField>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="تلفن ثابت *" htmlFor="supplier-landline" error={errors.landline?.message}>
            <Input id="supplier-landline" dir="ltr" placeholder="۰۲۱..." {...register("landline")} />
          </FormField>
          <FormField label="تلفن همراه *" htmlFor="supplier-mobile" error={errors.mobile?.message}>
            <Input id="supplier-mobile" dir="ltr" placeholder="۰۹..." {...register("mobile")} />
          </FormField>
        </div>

        {isLegal && (
          <div className="space-y-4 rounded-lg border border-gray-100 bg-gray-50 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="تلفن ثابت دوم" htmlFor="supplier-second-landline" error={errors.second_landline?.message}>
                <Input id="supplier-second-landline" dir="ltr" placeholder="۰۲۱..." {...register("second_landline")} />
              </FormField>
              <FormField label="نام مدیرعامل *" htmlFor="supplier-manager-name" error={errors.manager_name?.message}>
                <Input id="supplier-manager-name" placeholder="نام و نام خانوادگی" {...register("manager_name")} />
              </FormField>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="شماره تماس مستقیم مدیرعامل *" htmlFor="supplier-manager-mobile" error={errors.manager_mobile?.message}>
                <Input id="supplier-manager-mobile" dir="ltr" placeholder="۰۹..." {...register("manager_mobile")} />
              </FormField>
              <FormField label="نام رابط فروش / ثبت سفارش" htmlFor="supplier-sales-name" error={errors.sales_contact_name?.message}>
                <Input id="supplier-sales-name" placeholder="نام و نام خانوادگی" {...register("sales_contact_name")} />
              </FormField>
            </div>
          </div>
        )}

        {!isLegal && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="نام رابط فروش / ثبت سفارش" htmlFor="supplier-sales-name" error={errors.sales_contact_name?.message}>
              <Input id="supplier-sales-name" placeholder="نام و نام خانوادگی" {...register("sales_contact_name")} />
            </FormField>
            <FormField label="شماره تماس مستقیم رابط" htmlFor="supplier-sales-mobile" error={errors.sales_contact_mobile?.message}>
              <Input id="supplier-sales-mobile" dir="ltr" placeholder="۰۹..." {...register("sales_contact_mobile")} />
            </FormField>
          </div>
        )}

        <FormField label="کارشناس تأمین *" htmlFor="supplier-marketer" error={errors.supplier_marketer_id?.message}>
          <Select
            options={marketerOptions}
            value={marketerOptions.find((o) => o.value === marketerId) ?? null}
            onChange={(opt) => selectMarketer(opt ? Number(opt.value) : null)}
            placeholder="انتخاب کنید..."
            isClearable
          />
        </FormField>
      </div>
    </div>
  );
}