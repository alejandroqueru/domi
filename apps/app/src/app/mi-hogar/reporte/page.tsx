import { notFound } from "next/navigation";
import { RepairRequestPage } from "@/components/home/repair-request-page";
import { demoActiveLease } from "@/lib/demo/lease";

export default function ReportePage() {
  const lease = demoActiveLease();

  if (!lease) {
    notFound();
  }

  return <RepairRequestPage lease={lease} />;
}
