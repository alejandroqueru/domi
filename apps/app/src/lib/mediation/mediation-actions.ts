import type { DomiClient } from "@domi/backend/client";
import type {
  MediationClaimDetail,
  MediationClaimSummary,
  MediationRentSummary,
  MediationSettlementSummary,
} from "@/lib/mediation/mediation-types";
import { signLeaseTransaction } from "@/lib/wallets/sign-transaction";

type PendingBody = { transactionId: string; xdr: string; expiresAt: string };
type ActionResult = { status: "ok" } | { status: "error"; code: string };

async function readError(response: Response): Promise<string> {
  const body = (await response.json()) as { error?: string };

  return typeof body.error === "string" ? body.error : "action_failed";
}

async function submitPending(api: DomiClient, pending: PendingBody): Promise<ActionResult> {
  const signedXdr = await signLeaseTransaction(pending.xdr);
  const response = await api.transactions[":id"].submit.$post({
    param: { id: pending.transactionId },
    json: { signedXdr },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return { status: "ok" };
}

export async function loadMediationClaims(
  api: DomiClient,
): Promise<MediationClaimSummary[] | "unauthorized" | "forbidden"> {
  const response = await api.mediation.claims.$get();

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 403) {
    return "forbidden";
  }

  if (!response.ok) {
    return "forbidden";
  }

  return response.json();
}

export async function loadMediationClaim(
  api: DomiClient,
  claimId: string,
): Promise<MediationClaimDetail | "unauthorized" | "forbidden" | "not_found"> {
  const response = await api.mediation.claims[":id"].$get({ param: { id: claimId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 403) {
    return "forbidden";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}

export async function loadMediationRentPayments(
  api: DomiClient,
): Promise<MediationRentSummary[] | "unauthorized" | "forbidden"> {
  const response = await api.mediation["rent-payments"].$get();

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 403 || !response.ok) {
    return "forbidden";
  }

  return response.json();
}

export async function loadMediationSettlements(
  api: DomiClient,
): Promise<MediationSettlementSummary[] | "unauthorized" | "forbidden"> {
  const response = await api.mediation.settlements.$get();

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 403 || !response.ok) {
    return "forbidden";
  }

  return response.json();
}

export async function decideMediationClaim(
  api: DomiClient,
  claimId: string,
  input: { decidedFor: "tenant" | "landlord"; summary: string },
): Promise<ActionResult> {
  const response = await api.mediation.claims[":id"].decision.$post({
    param: { id: claimId },
    json: input,
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return submitPending(api, (await response.json()) as PendingBody);
}

export async function refundMediationClaim(
  api: DomiClient,
  claimId: string,
): Promise<ActionResult> {
  const response = await api.mediation.claims[":id"].refund.$post({ param: { id: claimId } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return { status: "ok" };
}

export async function decideMediationRent(
  api: DomiClient,
  leaseId: string,
  month: string,
  input: { confirmed: boolean; summary: string },
): Promise<ActionResult> {
  const response = await api.mediation["rent-payments"][":leaseId"][":month"].decision.$post({
    param: { leaseId, month },
    json: input,
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  if (!input.confirmed) {
    return { status: "ok" };
  }

  return submitPending(api, (await response.json()) as PendingBody);
}

export async function submitMediationSettlement(
  api: DomiClient,
  leaseId: string,
): Promise<ActionResult> {
  const response = await api.mediation.settlements[":leaseId"].transaction.$post({
    param: { leaseId },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return submitPending(api, (await response.json()) as PendingBody);
}
