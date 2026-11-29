import { CustomerWalletSection } from "./customer-wallet-section";

export function CustomerWalletTab({ customerId }: { customerId: number }) {
  return <CustomerWalletSection customerId={customerId} />;
}
