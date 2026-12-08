"use client";

import { MoveOutScreen } from "@/components/home/move-out-screen";
import type { LeaseView } from "@/lib/leases/types";

type MoveOutPageProps = {
  lease: LeaseView;
};

export function MoveOutPage({ lease }: MoveOutPageProps) {
  return <MoveOutScreen lease={lease} />;
}
