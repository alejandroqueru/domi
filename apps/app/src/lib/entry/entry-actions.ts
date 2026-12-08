import type { DomiClient } from "@domi/backend/client";
import type {
  DeliveryClaimView,
  EntryLease,
  InventoryItemView,
  InventoryView,
} from "@/lib/entry/entry-types";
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

export async function loadEntryLease(
  api: DomiClient,
  leaseId: string,
): Promise<EntryLease | "unauthorized" | "not_found"> {
  const response = await api.leases[":id"].$get({ param: { id: leaseId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}

export async function loadInventory(
  api: DomiClient,
  leaseId: string,
): Promise<InventoryView | "unauthorized" | "not_found"> {
  const response = await api.leases[":id"].inventory.$get({ param: { id: leaseId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}

export async function uploadInventoryPhoto(
  api: DomiClient,
  leaseId: string,
  input: { file: File; space: string; note: string },
): Promise<{ status: "ok"; item: InventoryItemView } | { status: "error"; code: string }> {
  const response = await api.leases[":id"].inventory.$post({
    param: { id: leaseId },
    form: {
      file: input.file,
      space: input.space,
      ...(input.note ? { note: input.note } : {}),
    },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return { status: "ok", item: (await response.json()) as InventoryItemView };
}

export async function removeInventoryItem(
  api: DomiClient,
  leaseId: string,
  itemId: string,
): Promise<ActionResult> {
  const response = await api.leases[":id"].inventory[":itemId"].$delete({
    param: { id: leaseId, itemId },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return { status: "ok" };
}

export async function uploadInventoryAnnex(
  api: DomiClient,
  leaseId: string,
  input: { file: File; space: string; note: string },
): Promise<{ status: "ok"; item: InventoryItemView } | { status: "error"; code: string }> {
  const response = await api.leases[":id"].inventory.annexes.$post({
    param: { id: leaseId },
    form: {
      file: input.file,
      space: input.space,
      ...(input.note ? { note: input.note } : {}),
    },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return { status: "ok", item: (await response.json()) as InventoryItemView };
}

export async function deliverKeys(api: DomiClient, leaseId: string): Promise<ActionResult> {
  const response = await api.leases[":id"].keys.$post({ param: { id: leaseId } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return submitPending(api, (await response.json()) as PendingBody);
}

export async function confirmEntry(api: DomiClient, leaseId: string): Promise<ActionResult> {
  const response = await api.leases[":id"]["entry-review"].confirm.$post({
    param: { id: leaseId },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return submitPending(api, (await response.json()) as PendingBody);
}

export async function submitDeliveryClaim(
  api: DomiClient,
  leaseId: string,
  input: { description: string; files: File[] },
): Promise<
  | { status: "ok"; claim: DeliveryClaimView }
  | { status: "error"; code: string }
> {
  const response = await api.leases[":id"].claims.delivery.$post({
    param: { id: leaseId },
    form: {
      description: input.description,
      files: input.files,
    },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const body = (await response.json()) as {
    claim: DeliveryClaimView;
    signature: PendingBody;
  };
  const signed = await submitPending(api, body.signature);

  if (signed.status !== "ok") {
    return signed;
  }

  return { status: "ok", claim: body.claim };
}

const CLAIM_STORAGE_PREFIX = "domi.entry.claim.";

export function rememberOpenClaim(leaseId: string, claim: DeliveryClaimView): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(`${CLAIM_STORAGE_PREFIX}${leaseId}`, JSON.stringify(claim));
}

export function readRememberedClaim(leaseId: string): DeliveryClaimView | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(`${CLAIM_STORAGE_PREFIX}${leaseId}`);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as DeliveryClaimView;
  } catch {
    return null;
  }
}
