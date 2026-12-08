import { notFound } from "next/navigation";
import { MoveOutPage } from "@/components/home/move-out-page";
import { demoActiveLease } from "@/lib/demo/lease";

export default function SalidaPage() {
  const lease = demoActiveLease();

  if (!lease) {
    notFound();
  }

  return <MoveOutPage lease={lease} />;
}
