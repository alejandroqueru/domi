import type { DomiClient } from "@domi/backend/client";
import type {
  ClosingView,
  SettlementLease,
  SettlementView,
} from "@/lib/settlement/settlement-types";
import { signLeaseTransaction } from "@/lib/wallets/sign-transaction";

type ActionResult = { status: "ok" } | { status: "error"; code: string };
type ClosingResult = { status: "ok"; closing: ClosingView } | { status: "error"; code: string };
type SettlementResult =
  | { status: "ok"; settlement: SettlementView }
  | { status: "error"; code: string };

async function readError(response: Response): Promise<string> {
  const body = (await response.json()) as { error?: string };

  return typeof body.error === "string" ? body.error : "action_failed";
}

export async function loadSettlementLease(
  api: DomiClient,
  leaseId: string,
): Promise<SettlementLease | "unauthorized" | "not_found"> {
  const response = await api.leases[":id"].$get({ param: { id: leaseId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}

export async function loadSettlement(
  api: DomiClient,
  leaseId: string,
): Promise<SettlementView | "unauthorized" | "not_found"> {
  const response = await api.leases[":id"].settlement.$get({ param: { id: leaseId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}

export async function startSettlement(
  api: DomiClient,
  leaseId: string,
): Promise<ClosingResult> {
  const response = await api.leases[":id"].settlement.$post({ param: { id: leaseId } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return { status: "ok", closing: (await response.json()) as ClosingView };
}

export async function signSettlement(
  api: DomiClient,
  leaseId: string,
  xdr: string,
): Promise<
  | { status: "ok"; settlement: SettlementView | null; leaseStatus: string | null }
  | { status: "error"; code: string }
> {
  const signedXdr = await signLeaseTransaction(xdr);
  const response = await api.leases[":id"].settlement.sign.$post({
    param: { id: leaseId },
    json: { signedXdr },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const body = (await response.json()) as {
    settlement: SettlementView | null;
    leaseStatus: string | null;
  };

  return { status: "ok", settlement: body.settlement, leaseStatus: body.leaseStatus };
}

export async function requestSettlementMediation(
  api: DomiClient,
  leaseId: string,
): Promise<SettlementResult> {
  const response = await api.leases[":id"].settlement.mediation.$post({
    param: { id: leaseId },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return { status: "ok", settlement: (await response.json()) as SettlementView };
}

export type { ActionResult };
