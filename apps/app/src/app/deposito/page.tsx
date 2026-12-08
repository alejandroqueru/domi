import { notFound } from "next/navigation";
import { DepositEscrowScreen } from "@/components/escrow/deposit-escrow-screen";
import { demoActiveLease } from "@/lib/demo/lease";

export default function DepositoPage() {
  const lease = demoActiveLease();

  if (!lease) {
    notFound();
  }

  return <DepositEscrowScreen lease={lease} />;
}
