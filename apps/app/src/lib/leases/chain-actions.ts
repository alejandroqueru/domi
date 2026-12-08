import type { DomiClient } from "@domi/backend/client";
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

export async function acceptLeaseRules(api: DomiClient, leaseId: string): Promise<ActionResult> {
  const response = await api.leases[":id"]["accept-rules"].$post({ param: { id: leaseId } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return { status: "ok" };
}

export async function proposeLeaseAgreement(api: DomiClient, leaseId: string): Promise<ActionResult> {
  const response = await api.leases[":id"].chain.proposal.$post({ param: { id: leaseId } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const pending = (await response.json()) as PendingBody;

  return submitPending(api, pending);
}

export async function acceptLeaseAgreement(api: DomiClient, leaseId: string): Promise<ActionResult> {
  const response = await api.leases[":id"].chain.acceptance.$post({ param: { id: leaseId } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const pending = (await response.json()) as PendingBody;

  return submitPending(api, pending);
}

export async function loadFormalizationLease(
  api: DomiClient,
  leaseId: string,
): Promise<import("@/lib/leases/formalization-types").FormalizationLease | "unauthorized" | "not_found"> {
  const response = await api.leases[":id"].$get({ param: { id: leaseId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}
