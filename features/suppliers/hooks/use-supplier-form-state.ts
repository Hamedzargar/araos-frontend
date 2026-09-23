// features/suppliers/hooks/use-supplier-form-state.ts
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { supplierFormSchema, SupplierFormValues } from "../schemas/supplier.schema";
import { Supplier } from "../types/supplier.types";

function str(value?: string | null): string {
  return value ?? "";
}

/** Coerces API ids (which may arrive as numeric strings) into numbers. */
function num(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

function numOrZero(value: unknown): number {
  return num(value) ?? 0;
}

export function useSupplierFormState(initialData?: Supplier | null) {
  const [uploadedMediaMap, setUploadedMediaMap] = useState<Record<number, { url: string; file_name?: string }>>({});

  const formMethods = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: initialData
      ? {
          nature: initialData.nature ?? "legal",
          request_type: "registration",
          company_name: str(initialData.company_name) || (initialData.nature !== "natural" ? str(initialData.name) : ""),
          registration_number: str(initialData.registration_number),
          national_id: str(initialData.national_id),
          economic_code: str(initialData.economic_code),
          supplier_name: str(initialData.supplier_name) || (initialData.nature === "natural" ? str(initialData.name) : ""),
          national_code: str(initialData.national_code),
          head_office_address: str(initialData.head_office_address),
          warehouse_address: str(initialData.warehouse_address),
          landline: str(initialData.landline),
          mobile: str(initialData.mobile) || str(initialData.phone),
          second_landline: str(initialData.second_landline),
          manager_name: str(initialData.manager_name),
          manager_mobile: str(initialData.manager_mobile),
          sales_contact_name: str(initialData.sales_contact_name),
          sales_contact_mobile: str(initialData.sales_contact_mobile),
          supplier_marketer_id: num(initialData.supplier_marketer_id),
          financial_manager_name: str(initialData.financial_manager_name),
          financial_manager_mobile: str(initialData.financial_manager_mobile),
          account_holder: str(initialData.account_holder),
          account_number: str(initialData.account_number),
          card_number: str(initialData.card_number),
          sheba_number: str(initialData.sheba_number),
          vat_status: initialData.vat_status ?? "yes",
          work_areas: (initialData.work_areas ?? []).map((area) => ({
            ...area,
            id: num(area.id) ?? undefined,
          })),
          connected_goods: (initialData.connected_goods ?? []).map((good) => ({
            ...good,
            id: numOrZero(good.id),
          })),
          documents: (initialData.documents ?? []).map((doc) => ({
            ...doc,
            media_id: num(doc.media_id) ?? undefined,
          })),
        }
      : {
          nature: "legal",
          request_type: "registration",
          company_name: "",
          registration_number: "",
          national_id: "",
          economic_code: "",
          supplier_name: "",
          national_code: "",
          head_office_address: "",
          warehouse_address: "",
          landline: "",
          mobile: "",
          second_landline: "",
          manager_name: "",
          manager_mobile: "",
          sales_contact_name: "",
          sales_contact_mobile: "",
          supplier_marketer_id: null,
          financial_manager_name: "",
          financial_manager_mobile: "",
          account_holder: "",
          account_number: "",
          card_number: "",
          sheba_number: "",
          vat_status: "yes",
          work_areas: [],
          connected_goods: [],
          documents: [],
        },
  });

  const nature = formMethods.watch("nature");
  const isLegal = nature === "legal";

  const uploadedMedia = useMemo(() => uploadedMediaMap, [uploadedMediaMap]);

  return {
    formMethods,
    isLegal,
    uploadedMedia,
    setUploadedMediaMap,
  };
}