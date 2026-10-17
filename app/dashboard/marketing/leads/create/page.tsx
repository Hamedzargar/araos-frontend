import { LeadFormPage } from "@/features/leads/components/lead-form-page";

export default async function CreateLeadPage({
  searchParams,
}: {
  searchParams: Promise<{ customer_id?: string }>;
}) {
  const { customer_id } = await searchParams;
  const customerId = customer_id ? Number(customer_id) : undefined;
  return <LeadFormPage customerId={customerId} />;
}
