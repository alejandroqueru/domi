import type { DomiClient } from "@domi/backend/client";
import type { ClaimLease, ClaimView } from "@/lib/claims/claim-types";
import { signLeaseTransaction } from "@/lib/wallets/sign-transaction";

type PendingBody = { transactionId: string; xdr: string; expiresAt: string };
type ActionResult = { status: "ok" } | { status: "error"; code: string };
type ClaimResult =
  | { status: "ok"; claim: ClaimView }
  | { status: "error"; code: string };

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

async function finishAnchored(
  api: DomiClient,
  body: { claim: ClaimView; signature: PendingBody },
): Promise<ClaimResult> {
  const signed = await submitPending(api, body.signature);

  if (signed.status !== "ok") {
    return signed;
  }

  return { status: "ok", claim: body.claim };
}

export async function loadClaimLease(
  api: DomiClient,
  leaseId: string,
): Promise<ClaimLease | "unauthorized" | "not_found"> {
  const response = await api.leases[":id"].$get({ param: { id: leaseId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}

export async function loadClaim(
  api: DomiClient,
  claimId: string,
): Promise<ClaimView | "unauthorized" | "not_found"> {
  const response = await api.claims[":id"].$get({ param: { id: claimId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}

export async function openRepairClaim(
  api: DomiClient,
  leaseId: string,
  input: {
    description: string;
    amount: number;
    itemId: string;
    files: File[];
    invoice: File;
  },
): Promise<ClaimResult> {
  const response = await api.leases[":id"].claims.repair.$post({
    param: { id: leaseId },
    form: {
      description: input.description,
      amount: String(input.amount),
      itemId: input.itemId,
      files: input.files,
      invoice: input.invoice,
    },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return finishAnchored(api, (await response.json()) as { claim: ClaimView; signature: PendingBody });
}

export async function openReportClaim(
  api: DomiClient,
  leaseId: string,
  input: { description: string; files: File[] },
): Promise<ClaimResult> {
  const response = await api.leases[":id"].claims.report.$post({
    param: { id: leaseId },
    form: {
      description: input.description,
      files: input.files,
    },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return finishAnchored(api, (await response.json()) as { claim: ClaimView; signature: PendingBody });
}

export async function openLateFeeClaim(
  api: DomiClient,
  leaseId: string,
  month: string,
): Promise<ClaimResult> {
  const response = await api.leases[":id"].claims["late-fee"].$post({
    param: { id: leaseId },
    json: { month },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return finishAnchored(api, (await response.json()) as { claim: ClaimView; signature: PendingBody });
}

export async function disputeClaim(api: DomiClient, claimId: string): Promise<ClaimResult> {
  const response = await api.claims[":id"].dispute.$post({ param: { id: claimId } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const body = (await response.json()) as { claim: ClaimView };

  return { status: "ok", claim: body.claim };
}

export async function acceptDeliveryClaim(api: DomiClient, claimId: string): Promise<ClaimResult> {
  const response = await api.claims[":id"].accept.$post({ param: { id: claimId } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const body = (await response.json()) as { claim: ClaimView };

  return { status: "ok", claim: body.claim };
}

export async function acceptClaimDiscount(api: DomiClient, claimId: string): Promise<ClaimResult> {
  const response = await api.claims[":id"].discount.$post({ param: { id: claimId } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const body = (await response.json()) as { claim: ClaimView };

  return { status: "ok", claim: body.claim };
}

export async function payClaimWithReceipt(
  api: DomiClient,
  claimId: string,
  file: File,
): Promise<ClaimResult> {
  const response = await api.claims[":id"].payment.$post({
    param: { id: claimId },
    form: { file },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const body = (await response.json()) as { claim: ClaimView };

  return { status: "ok", claim: body.claim };
}

export async function confirmClaimPayment(api: DomiClient, claimId: string): Promise<ClaimResult> {
  const response = await api.claims[":id"].payment.confirm.$post({ param: { id: claimId } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const body = (await response.json()) as { claim: ClaimView };

  return { status: "ok", claim: body.claim };
}

const CLAIM_LIST_PREFIX = "domi.claims.lease.";

export function rememberLeaseClaim(leaseId: string, claim: ClaimView): void {
  if (typeof window === "undefined") {
    return;
  }

  const key = `${CLAIM_LIST_PREFIX}${leaseId}`;
  const current = readRememberedClaims(leaseId).filter((entry) => entry.id !== claim.id);

  window.sessionStorage.setItem(key, JSON.stringify([claim, ...current].slice(0, 20)));
}

export function readRememberedClaims(leaseId: string): ClaimView[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.sessionStorage.getItem(`${CLAIM_LIST_PREFIX}${leaseId}`);

  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as ClaimView[];
  } catch {
    return [];
  }
}

export { claimPath, claimsPath } from "@/lib/claims/claim-paths";

