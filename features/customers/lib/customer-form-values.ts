import type { CustomerFormValues } from "../schemas/customer.schema";
import type { Customer } from "../types";
import { sanitizeEmail } from "@/lib/utils";

export function customerToFormValues(customer: Customer): CustomerFormValues {
  return {
    legal_name: customer.legal_name ?? "",
    trade_name: customer.trade_name ?? "",
    industry: customer.industry ?? "",
    other_industry: customer.other_industry ?? "",
    organization_size: customer.organization_size ?? "small",
    organization_type: customer.organization_type ?? "",
    website: customer.website ?? "",
    email: sanitizeEmail(customer.email),
    national_id: customer.national_id ?? "",
    sepidar_code: customer.sepidar_code ?? "",
    economic_code: customer.economic_code ?? "",
    number_of_employees: customer.number_of_employees ?? undefined,
    is_active: customer.is_active ?? true,
    addresses: (customer.addresses ?? []).map((address) => ({
      ...address,
      state_id: address.state_id ?? 0,
      city_id: address.city_id ?? 0,
      postal_code: address.postal_code ?? "",
      phone_number: address.phone_number ?? "",
    })),
    relations: (customer.customer_users ?? customer.relations ?? []).map(
      (relation) => ({
        ...relation,
        phone: relation.phone ?? "",
        email: sanitizeEmail(relation.email),
        organizational_unit: relation.organizational_unit ?? "",
        organizational_position: relation.organizational_position ?? "",
        relationship_description: relation.relationship_description ?? "",
      })
    ),
  };
}
