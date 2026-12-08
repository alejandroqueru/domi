"use client";

import { useRouter } from "next/navigation";
import { RentPaymentScreen } from "@/components/home/rent-payment-screen";
import type { DemoLeaseHome } from "@/lib/demo/lease";

type RentPaymentPageProps = {
  lease: DemoLeaseHome;
};

export function RentPaymentPage({ lease }: RentPaymentPageProps) {
  const router = useRouter();

  return (
    <RentPaymentScreen
      lease={lease}
      onConfirm={() => {
        router.push("/mi-hogar");
      }}
    />
  );
}
