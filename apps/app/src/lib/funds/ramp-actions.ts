import type { DomiClient } from "@domi/backend/client";

export type RampOrderView = {
  id: string;
  leaseId: string | null;
  status: string;
  currencyCode: string;
  fiatCents: number | null;
  cryptoAmount: number | null;
  cryptoTxHash: string | null;
  createdAt: string;
};

type CreateResult =
  | { status: "ok"; order: RampOrderView; widgetUrl: string; mock: boolean }
  | { status: "error"; code: string };

async function readError(response: Response): Promise<string> {
  const body = (await response.json()) as { error?: string };

  return typeof body.error === "string" ? body.error : "action_failed";
}

export async function createRampOrder(
  api: DomiClient,
  input: { dollars: number; leaseId?: string },
): Promise<CreateResult> {
  const response = await api.ramps.orders.$post({
    json: {
      dollars: input.dollars,
      ...(input.leaseId ? { leaseId: input.leaseId } : {}),
    },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const body = (await response.json()) as {
    order: RampOrderView;
    widgetUrl: string;
    mock: boolean;
  };

  return { status: "ok", order: body.order, widgetUrl: body.widgetUrl, mock: body.mock };
}

export async function loadRampOrder(
  api: DomiClient,
  orderId: string,
): Promise<RampOrderView | "unauthorized" | "not_found"> {
  const response = await api.ramps.orders[":id"].$get({ param: { id: orderId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  return response.json();
}

export async function completeMockRampOrder(
  api: DomiClient,
  orderId: string,
): Promise<{ status: "ok"; order: RampOrderView } | { status: "error"; code: string }> {
  const response = await api.ramps.orders[":id"]["mock-complete"].$post({
    param: { id: orderId },
  });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  return { status: "ok", order: (await response.json()) as RampOrderView };
}
