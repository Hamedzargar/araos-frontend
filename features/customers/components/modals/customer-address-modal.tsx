"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import {
  useCities,
  useCustomerMutations,
  useStates,
} from "../../hooks/use-customers";
import { customerToFormValues } from "../../lib/customer-form-values";
import { FIELD_LIMITS, onlyDigits } from "@/lib/utils";
import {
  customerAddressSchema,
  type CustomerAddressValues,
} from "../../schemas/customer.schema";
import type { Customer, CustomerAddress } from "../../types";

const EMPTY_ADDRESS: CustomerAddressValues = {
  address_name: "",
  state_id: 0,
  city_id: 0,
  address_detail: "",
  postal_code: "",
  phone_number: "",
  is_default: false,
};

interface CustomerAddressModalProps {
  open: boolean;
  onClose: () => void;
  customer: Customer;
  address?: CustomerAddress;
}

export function CustomerAddressModal({
  open,
  onClose,
  customer,
  address,
}: CustomerAddressModalProps) {
  const { update } = useCustomerMutations();
  const form = useForm<CustomerAddressValues>({
    resolver: zodResolver(customerAddressSchema),
    defaultValues: EMPTY_ADDRESS,
  });
  const { control, register, handleSubmit, reset, setValue, watch } = form;
  const stateId = watch("state_id");
  const { data: states } = useStates();
  const { data: cities } = useCities(stateId || undefined);

  const stateOptions = (states ?? []).map((state) => ({
    value: state.id,
    label: state.name,
  }));
  const cityOptions = (cities ?? []).map((city) => ({
    value: city.id,
    label: city.name,
  }));

  useEffect(() => {
    if (!open) return;
    reset(
      address
        ? {
            id: address.id,
            address_name: address.address_name,
            state_id: address.state_id ?? 0,
            city_id: address.city_id ?? 0,
            address_detail: address.address_detail,
            postal_code: address.postal_code ?? "",
            phone_number: address.phone_number ?? "",
            is_default: address.is_default,
          }
        : EMPTY_ADDRESS
    );
  }, [open, address, reset]);

  const onSubmit = handleSubmit((values) => {
    const base = customerToFormValues(customer);
    const nextAddresses = [...base.addresses];
    const targetIndex = address?.id
      ? nextAddresses.findIndex((item) => item.id === address.id)
      : -1;

    if (targetIndex >= 0) {
      nextAddresses[targetIndex] = values;
    } else {
      nextAddresses.push(values);
    }

    if (values.is_default) {
      const defaultIndex =
        targetIndex >= 0 ? targetIndex : nextAddresses.length - 1;
      nextAddresses.forEach((item, index) => {
        item.is_default = index === defaultIndex;
      });
    }

    update.mutate(
      { id: customer.id, payload: { ...base, addresses: nextAddresses } },
      {
        onSuccess: () => {
          toast.success("آدرس ذخیره شد");
          onClose();
        },
        onError: () => toast.error("خطا در ذخیره آدرس"),
      }
    );
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={address ? "ویرایش آدرس" : "آدرس جدید"}
      size="lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="عنوان آدرس *">
            <Input {...register("address_name")} />
          </FormField>

          <FormField label="استان *">
            <Controller
              control={control}
              name="state_id"
              render={({ field }) => (
                <Select
                  instanceId="customer-address-state"
                  isClearable
                  placeholder="انتخاب استان..."
                  options={stateOptions}
                  value={
                    stateOptions.find((option) => option.value === field.value) ??
                    null
                  }
                  onChange={(option) => {
                    field.onChange(option?.value ?? 0);
                    setValue("city_id", 0, { shouldDirty: true });
                  }}
                />
              )}
            />
          </FormField>

          <FormField label="شهر *">
            <Controller
              control={control}
              name="city_id"
              render={({ field }) => (
                <Select
                  instanceId="customer-address-city"
                  isClearable
                  placeholder="انتخاب شهر..."
                  options={cityOptions}
                  value={
                    cityOptions.find((option) => option.value === field.value) ??
                    null
                  }
                  onChange={(option) => field.onChange(option?.value ?? 0)}
                />
              )}
            />
          </FormField>

          <FormField label="کد پستی *">
            <Controller
              control={control}
              name="postal_code"
              render={({ field }) => (
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={FIELD_LIMITS.postalCode}
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(onlyDigits(e.target.value, FIELD_LIMITS.postalCode))
                  }
                  onBlur={field.onBlur}
                />
              )}
            />
          </FormField>

          <FormField label="شماره تماس">
            <Controller
              control={control}
              name="phone_number"
              render={({ field }) => (
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={FIELD_LIMITS.landline}
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(onlyDigits(e.target.value, FIELD_LIMITS.landline))
                  }
                  onBlur={field.onBlur}
                />
              )}
            />
          </FormField>
        </div>

        <FormField label="نشانی کامل *">
          <Input {...register("address_detail")} />
        </FormField>

        <Toggle
          checked={watch("is_default") ?? false}
          onChange={(value) =>
            setValue("is_default", value, { shouldDirty: true })
          }
          label="آدرس پیش‌فرض"
        />

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            className="border border-gray-300"
            onClick={onClose}
          >
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={update.isPending}>
            {update.isPending ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
