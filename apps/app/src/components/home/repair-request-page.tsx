"use client";

import { RepairRequestScreen } from "@/components/home/repair-request-screen";
import type { LeaseView } from "@/lib/leases/types";

type RepairRequestPageProps = {
  lease: LeaseView;
};

export function RepairRequestPage({ lease }: RepairRequestPageProps) {
  return <RepairRequestScreen lease={lease} />;
}
