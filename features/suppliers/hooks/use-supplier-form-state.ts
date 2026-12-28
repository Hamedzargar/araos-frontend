// features/suppliers/hooks/use-supplier-form-state.ts
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createSupplierFormSchema,
  SupplierFormMode,
  SupplierFormValues,
} from "../schemas/supplier.schema";
import type {
  Supplier,
  SupplierBankAccount,
  SupplierPhone,
} from "../types/supplier.types";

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

function toBankAccount(account: SupplierBankAccount): SupplierBankAccount {
  return {
    id: account.id,
    bank_name: str(account.bank_name),
    account_holder: str(account.account_holder),
    account_number: str(account.account_number),
    card_number: str(account.card_number),
    sheba_number: str(account.sheba_number),
    is_default: Boolean(account.is_default),
  };
}

function toPhone(phone: SupplierPhone): SupplierPhone {
  return {
    id: phone.id,
    type: phone.type,
    number: str(phone.number),
    extension: phone.extension ?? null,
    label: phone.label ?? null,
    is_default: Boolean(phone.is_default),
  };
}

function normalizePhones(phones: SupplierPhone[]): SupplierPhone[] {
  if (phones.length === 0) return phones;
  if (phones.some((phone) => phone.is_default)) return phones;
  return phones.map((phone, index) => ({ ...phone, is_default: index === 0 }));
}

/** Creation + completion + full edit form. */
export function useSupplierFormState(
  initialData?: Supplier | null,
  mode: SupplierFormMode = "edit"
) {
  const initialPhones = normalizePhones(
    (initialData?.phones ?? []).map(toPhone)
  );
  const defaultPhone =
    initialPhones.find((phone) => phone.is_default) ?? initialPhones[0];

  const formMethods = useForm<SupplierFormValues>({
    resolver: zodResolver(createSupplierFormSchema(mode)),
    defaultValues: initialData
      ? {
          nature: initialData.nature ?? "legal",
          legal_name:
            str(initialData.legal_name) ||
            (initialData.nature !== "natural" ? str(initialData.name) : ""),
          national_id: str(initialData.national_id),
          economic_code: str(initialData.economic_code),
          supplier_name:
            str(initialData.supplier_name) ||
            (initialData.nature === "natural" ? str(initialData.name) : ""),
          national_code: str(initialData.national_code),
          supplier_sepidar_code: str(initialData.supplier_sepidar_code),
          contact_name: str(initialData.contact_name),
          contact_mobile:
            str(initialData.contact_mobile) || str(defaultPhone?.number),
          head_office_address: str(initialData.head_office_address),
          warehouse_address: str(initialData.warehouse_address),
          landline: str(initialData.landline),
          financial_manager_name: str(initialData.financial_manager_name),
          financial_manager_mobile: str(initialData.financial_manager_mobile),
          category_ids: (initialData.categories ?? []).map((category) =>
            numOrZero(category.id)
          ),
          work_area_ids: (initialData.work_areas ?? []).map((area) =>
            numOrZero(area.id)
          ),
          is_printed_only: Boolean(initialData.is_printed_only),
          assigned_admin_id: num(initialData.assigned_admin_id),
          bank_accounts: (initialData.bank_accounts ?? []).map(toBankAccount),
          email: str(initialData.email),
          registration_number: str(initialData.registration_number),
          documents: (initialData.documents ?? []).map((doc) => ({
            ...doc,
            media_id: num(doc.media_id) ?? undefined,
          })),
          is_active: initialData.is_active ?? true,
          phones: initialPhones,
        }
      : {
          nature: "legal",
          legal_name: "",
          national_id: "",
          economic_code: "",
          supplier_name: "",
          national_code: "",
          supplier_sepidar_code: "",
          contact_name: "",
          contact_mobile: "",
          head_office_address: "",
          warehouse_address: "",
          landline: "",
          financial_manager_name: "",
          financial_manager_mobile: "",
          category_ids: [],
          work_area_ids: [],
          is_printed_only: false,
          assigned_admin_id: null,
          bank_accounts: [],
          email: "",
          registration_number: "",
          documents: [],
          is_active: true,
          phones: [],
        },
  });

  const nature = formMethods.watch("nature");
  const isLegal = nature === "legal";

  return {
    formMethods,
    isLegal,
  };
}
