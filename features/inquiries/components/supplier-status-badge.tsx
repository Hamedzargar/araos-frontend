"use client";

import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import { Badge } from "@/components/ui/badge";
import { InquirySupplier, isSupplierDeclined } from "../types";

/** True when the Jalali `price_ttl` is in the past. */
function isPriceTtlExpired(ttl?: string | null) {
  if (!ttl) return false;
  const date = new DateObject({ date: ttl, calendar: persian });
  if (!date.isValid) return false;
  return date.toDate().getTime() < Date.now();
}

function hasPrice(supplier: InquirySupplier) {
  const price = supplier.pricing?.offered_price;
  return price != null && String(price).trim() !== "";
}

/**
 * Unified supplier state badge. Declined suppliers (either flag false) read as
 * "امکان تامین ندارد"; enabled suppliers show their quote state instead —
 * whether a price exists and whether its Price TTL has passed.
 */
export function SupplierStatusBadge({ supplier }: { supplier: InquirySupplier }) {
  if (isSupplierDeclined(supplier)) {
    return <Badge tone="gray">امکان تامین ندارد</Badge>;
  }

  // Unanswered supplier: still assigned, no pricing submitted yet.
  if (supplier.status === "assigned" && supplier.pricing == null) {
    return <Badge tone="gray">بدون پاسخ</Badge>;
  }

  if (supplier.inquiries_enabled == null && supplier.pricing == null) return null;

  if (!hasPrice(supplier)) {
    return <Badge tone="gray">بدون قیمت</Badge>;
  }

  const ttl = supplier.pricing?.price_ttl;
  if (!ttl) {
    return <Badge tone="blue">قیمت ثبت شده</Badge>;
  }

  return isPriceTtlExpired(ttl) ? (
    <Badge tone="red">قیمت منقضی</Badge>
  ) : (
    <Badge tone="green">قیمت معتبر</Badge>
  );
}
