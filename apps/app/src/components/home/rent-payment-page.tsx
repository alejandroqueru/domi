"use client";

import { RentPaymentScreen } from "@/components/home/rent-payment-screen";
import type { TenantHomeView } from "@/lib/leases/types";

type RentPaymentPageProps = {
  home: TenantHomeView;
};

export function RentPaymentPage({ home }: RentPaymentPageProps) {
  return <RentPaymentScreen home={home} />;
}
