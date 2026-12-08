import { notFound } from "next/navigation";
import { RentPaymentPage } from "@/components/home/rent-payment-page";
import { demoActiveLease } from "@/lib/demo/lease";

export default function PagarRentaPage() {
  const lease = demoActiveLease();

  if (!lease) {
    notFound();
  }

  return <RentPaymentPage lease={lease} />;
}
