"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { useLeadOptionChoices } from "@/features/lead-options/hooks/use-lead-options";
import { FIELD_LIMITS, onlyDigits, sanitizeEmail } from "@/lib/utils";
import { useCustomerMutations } from "../../hooks/use-customers";
import { customerToFormValues } from "../../lib/customer-form-values";
import {
  customerRelationSchema,
  type CustomerRelationValues,
} from "../../schemas/customer.schema";
import type { Customer, CustomerRelation } from "../../types";

const EMPTY_RELATION: CustomerRelationValues = {
  full_name: "",
  phone: "",
  email: "",
  organizational_unit: "",
  organizational_position: "",
  is_default: false,
  relationship_description: "",
};

interface CustomerContactModalProps {
  open: boolean;
  onClose: () => void;
  customer: Customer;
  relation?: CustomerRelation;
}

export function CustomerContactModal({
  open,
  onClose,
  customer,
  relation,
}: CustomerContactModalProps) {
  const { update } = useCustomerMutations();
  const form = useForm<CustomerRelationValues>({
    resolver: zodResolver(customerRelationSchema),
    defaultValues: EMPTY_RELATION,
  });
  const { control, register, handleSubmit, reset, setValue, watch } = form;
  const unitOptions = useLeadOptionChoices("organizational_unit");
  const positionOptions = useLeadOptionChoices("organizational_position");
  const [otherUnit, setOtherUnit] = useState(
    customer.other_values?.organizational_unit ?? ""
  );
  const [otherPosition, setOtherPosition] = useState(
    customer.other_values?.organizational_position ?? ""
  );

  useEffect(() => {
    if (!open) return;
    setOtherUnit(customer.other_values?.organizational_unit ?? "");
    setOtherPosition(customer.other_values?.organizational_position ?? "");
    reset(
      relation
        ? {
            id: relation.id,
            full_name: relation.full_name,
            phone: relation.phone ?? "",
            email: sanitizeEmail(relation.email),
            organizational_unit: relation.organizational_unit ?? "",
            organizational_position: relation.organizational_position ?? "",
            is_default: relation.is_default,
            relationship_description: relation.relationship_description ?? "",
          }
        : EMPTY_RELATION
    );
  }, [
    open,
    relation,
    reset,
    customer.other_values?.organizational_unit,
    customer.other_values?.organizational_position,
  ]);

  const onSubmit = handleSubmit((values) => {
    const base = customerToFormValues(customer);
    const nextRelations = [...base.relations];
    const targetIndex = relation?.id
      ? nextRelations.findIndex((item) => item.id === relation.id)
      : -1;

    if (targetIndex >= 0) {
      nextRelations[targetIndex] = values;
    } else {
      nextRelations.push(values);
    }

    if (values.is_default) {
      const defaultIndex =
        targetIndex >= 0 ? targetIndex : nextRelations.length - 1;
      nextRelations.forEach((item, index) => {
        item.is_default = index === defaultIndex;
      });
    }

    const otherValues: Record<string, string> = {
      ...(base.other_values ?? {}),
    };
    if (values.organizational_unit === "other" && otherUnit.trim()) {
      otherValues.organizational_unit = otherUnit.trim();
    } else if (values.organizational_unit !== "other") {
      delete otherValues.organizational_unit;
    }
    if (values.organizational_position === "other" && otherPosition.trim()) {
      otherValues.organizational_position = otherPosition.trim();
    } else if (values.organizational_position !== "other") {
      delete otherValues.organizational_position;
    }

    update.mutate(
      {
        id: customer.id,
        payload: {
          ...base,
          other_values: otherValues,
          relations: nextRelations,
        },
      },
      {
        onSuccess: () => {
          toast.success("رابط ذخیره شد");
          onClose();
        },
        onError: () => toast.error("خطا در ذخیره رابط"),
      }
    );
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={relation ? "ویرایش رابط" : "رابط جدید"}
      size="lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="نام و نام خانوادگی *">
            <Input {...register("full_name")} />
          </FormField>

          <FormField label="تلفن *">
            <Controller
              control={control}
              name="phone"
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

          <FormField label="ایمیل">
            <Input dir="ltr" {...register("email")} />
          </FormField>

          <FormField label="واحد سازمانی *">
            <Controller
              control={control}
              name="organizational_unit"
              render={({ field }) => (
                <>
                  <Select
                    instanceId="customer-contact-unit"
                    isClearable
                    placeholder="انتخاب واحد..."
                    options={unitOptions}
                    value={
                      unitOptions.find(
                        (option) => option.value === field.value
                      ) ?? null
                    }
                    onChange={(option) => field.onChange(option?.value ?? "")}
                  />
                  {field.value === "other" && (
                    <Input
                      className="mt-2"
                      placeholder="واحد سازمانی (سایر)"
                      value={otherUnit}
                      onChange={(e) => setOtherUnit(e.target.value)}
                    />
                  )}
                </>
              )}
            />
          </FormField>

          <FormField label="سمت سازمانی *">
            <Controller
              control={control}
              name="organizational_position"
              render={({ field }) => (
                <>
                  <Select
                    instanceId="customer-contact-position"
                    isClearable
                    placeholder="انتخاب سطح..."
                    options={positionOptions}
                    value={
                      positionOptions.find(
                        (option) => option.value === field.value
                      ) ?? null
                    }
                    onChange={(option) => field.onChange(option?.value ?? "")}
                  />
                  {field.value === "other" && (
                    <Input
                      className="mt-2"
                      placeholder="سمت سازمانی (سایر)"
                      value={otherPosition}
                      onChange={(e) => setOtherPosition(e.target.value)}
                    />
                  )}
                </>
              )}
            />
          </FormField>
        </div>

        <FormField label="توضیحات رابطه">
          <Textarea
            rows={2}
            placeholder="توضیحات تکمیلی..."
            {...register("relationship_description")}
          />
        </FormField>

        <Toggle
          checked={watch("is_default") ?? false}
          onChange={(value) =>
            setValue("is_default", value, { shouldDirty: true })
          }
          label="رابط پیش‌فرض"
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
