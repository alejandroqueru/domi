"use client";

import { useRouter } from "next/navigation";
import { RepairRequestScreen } from "@/components/home/repair-request-screen";
import type { DemoLeaseHome } from "@/lib/demo/lease";

type RepairRequestPageProps = {
  lease: DemoLeaseHome;
};

export function RepairRequestPage({ lease }: RepairRequestPageProps) {
  const router = useRouter();

  return (
    <RepairRequestScreen
      lease={lease}
      onSubmit={() => {
        router.push("/deposito");
      }}
    />
  );
}
