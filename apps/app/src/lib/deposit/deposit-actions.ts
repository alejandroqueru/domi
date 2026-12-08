import type { DomiClient } from "@domi/backend/client";
import { signLeaseTransaction } from "@/lib/wallets/sign-transaction";
import type { FormalizationLease } from "@/lib/leases/formalization-types";

type PendingBody = { transactionId: string; xdr: string; expiresAt: string };

type ActionResult = { status: "ok" } | { status: "error"; code: string };

async function readError(response: Response): Promise<string> {
  const body = (await response.json()) as { error?: string };

  return typeof body.error === "string" ? body.error : "action_failed";
}

export async function fundLeaseDeposit(api: DomiClient, leaseId: string): Promise<ActionResult> {
  const response = await api.leases[":id"].deposit.$post({ param: { id: leaseId } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const pending = (await response.json()) as PendingBody;
  const signedXdr = await signLeaseTransaction(pending.xdr);
  const submit = await api.transactions[":id"].submit.$post({
    param: { id: pending.transactionId },
    json: { signedXdr },
  });

  if (!submit.ok) {
    return { status: "error", code: await readError(submit) };
  }

  return { status: "ok" };
}

export async function convertXlmToUsdc(
  api: DomiClient,
  leaseId: string,
  usdcAmount: number,
): Promise<ActionResult> {
  const response = await api.leases[":id"].conversions.$post({
    param: { id: leaseId },
    json: { usdcAmount },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const pending = (await response.json()) as PendingBody;
  const signedXdr = await signLeaseTransaction(pending.xdr);
  const submit = await api.transactions[":id"].submit.$post({
    param: { id: pending.transactionId },
    json: { signedXdr },
  });

  if (!submit.ok) {
    return { status: "error", code: await readError(submit) };
  }

  return { status: "ok" };
}

export async function loadDepositLease(
  api: DomiClient,
  leaseId: string,
): Promise<FormalizationLease | "unauthorized" | "not_found"> {
  const response = await api.leases[":id"].$get({ param: { id: leaseId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}
