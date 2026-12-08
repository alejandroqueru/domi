import type { DomiClient } from "@domi/backend/client";
import type { RentLease, RentMonthDetail, RentMonthSummary } from "@/lib/rent/rent-types";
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

export async function loadRentLease(
  api: DomiClient,
  leaseId: string,
): Promise<RentLease | "unauthorized" | "not_found"> {
  const response = await api.leases[":id"].$get({ param: { id: leaseId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}

export async function loadRentMonths(
  api: DomiClient,
  leaseId: string,
): Promise<RentMonthSummary[] | "unauthorized" | "not_found"> {
  const response = await api.leases[":id"].rent.$get({ param: { id: leaseId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}

export async function loadRentMonth(
  api: DomiClient,
  leaseId: string,
  month: string,
): Promise<RentMonthDetail | "unauthorized" | "not_found"> {
  const response = await api.leases[":id"].rent[":month"].$get({
    param: { id: leaseId, month },
  });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}

export async function payRentMonth(
  api: DomiClient,
  leaseId: string,
  month: string,
): Promise<ActionResult> {
  const response = await api.leases[":id"].rent[":month"].pay.$post({
    param: { id: leaseId, month },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return submitPending(api, (await response.json()) as PendingBody);
}

export async function submitRentReceipt(
  api: DomiClient,
  leaseId: string,
  month: string,
  input: { file: File; paidAt: string },
): Promise<{ status: "ok"; month: RentMonthDetail } | { status: "error"; code: string }> {
  const response = await api.leases[":id"].rent[":month"].receipt.$post({
    param: { id: leaseId, month },
    form: {
      file: input.file,
      paidAt: input.paidAt,
    },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return { status: "ok", month: (await response.json()) as RentMonthDetail };
}

export async function confirmRentReceipt(
  api: DomiClient,
  leaseId: string,
  month: string,
): Promise<ActionResult> {
  const response = await api.leases[":id"].rent[":month"].confirm.$post({
    param: { id: leaseId, month },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return submitPending(api, (await response.json()) as PendingBody);
}

export async function requestRentDecision(
  api: DomiClient,
  leaseId: string,
  month: string,
): Promise<{ status: "ok"; month: RentMonthSummary } | { status: "error"; code: string }> {
  const response = await api.leases[":id"].rent[":month"]["decision-request"].$post({
    param: { id: leaseId, month },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return { status: "ok", month: (await response.json()) as RentMonthSummary };
}
