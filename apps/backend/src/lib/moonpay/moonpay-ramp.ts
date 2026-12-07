import type { RampOrderUpdate, RampService, RampStatus } from "../../deps";
import { toSmallestUnits } from "../stellar/asset-units";
import { signedWidgetUrl } from "./url-signing";
import { isMoonpayWebhook } from "./webhook-signature";

const CENTS_PER_DOLLAR = 100;
const STATUSES: readonly RampStatus[] = ["waitingPayment", "pending", "waitingAuthorization", "completed", "failed"];

type MoonpayConfig = {
  widgetUrl: string;
  apiUrl: string;
  publishableKey: string;
  secretKey: string;
  webhookKey: string | null;
  redirectUrl: string;
};

type MoonpayTransaction = {
  id?: string;
  status?: string;
  externalTransactionId?: string;
  quoteCurrencyAmount?: number | null;
  cryptoTransactionId?: string | null;
};

export function orderUpdateOf(transaction: MoonpayTransaction): RampOrderUpdate | null {
  const status = STATUSES.find((known) => known === transaction.status);

  if (!status || !transaction.externalTransactionId) {
    return null;
  }

  return {
    orderId: transaction.externalTransactionId,
    externalId: transaction.id ?? null,
    status,
    cryptoAmount: typeof transaction.quoteCurrencyAmount === "number" ? toSmallestUnits(transaction.quoteCurrencyAmount) : null,
    cryptoTxHash: transaction.cryptoTransactionId ?? null,
  };
}

export function createMoonpayRamp(config: MoonpayConfig): RampService {
  return {
    mock: false,

    widgetUrl(order) {
      return signedWidgetUrl(
        config.widgetUrl,
        {
          apiKey: config.publishableKey,
          currencyCode: order.currencyCode,
          walletAddress: order.walletAddress,
          baseCurrencyCode: "usd",
          baseCurrencyAmount: String(order.fiatCents / CENTS_PER_DOLLAR),
          externalTransactionId: order.id,
          externalCustomerId: order.userId,
          redirectURL: config.redirectUrl,
        },
        config.secretKey,
      );
    },

    async fetchOrder(orderId) {
      const response = await fetch(`${config.apiUrl}/v1/transactions/ext/${encodeURIComponent(orderId)}?apiKey=${encodeURIComponent(config.publishableKey)}`);

      if (response.status === 404) {
        return null;
      }

      if (!response.ok) {
        throw new Error(`MoonPay returned ${response.status} for order ${orderId}`);
      }

      const body: unknown = await response.json();
      const [latest] = (Array.isArray(body) ? body : [body]) as MoonpayTransaction[];

      return latest ? orderUpdateOf(latest) : null;
    },

    readWebhook(header, rawBody, now) {
      if (!config.webhookKey || !isMoonpayWebhook(header, rawBody, config.webhookKey, now)) {
        return null;
      }

      const event = JSON.parse(rawBody) as { data?: MoonpayTransaction };

      return event.data ? orderUpdateOf(event.data) : null;
    },
  };
}

export function createMockRamp(appUrl: string): RampService {
  return {
    mock: true,
    widgetUrl: (order) => `${appUrl}/rampas/simulada?orden=${order.id}`,
    fetchOrder: async () => null,
    readWebhook: () => null,
  };
}
