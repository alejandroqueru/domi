"use client";

import { useRouter } from "next/navigation";
import { MoveOutScreen } from "@/components/home/move-out-screen";
import { demoMoveOutProposal, type DemoLeaseHome } from "@/lib/demo/lease";

type MoveOutPageProps = {
  lease: DemoLeaseHome;
};

export function MoveOutPage({ lease }: MoveOutPageProps) {
  const router = useRouter();
  const proposal = demoMoveOutProposal(lease.property);

  return (
    <MoveOutScreen
      lease={lease}
      proposal={proposal}
      onAccept={() => {
        router.push("/mi-hogar");
      }}
    />
  );
}
