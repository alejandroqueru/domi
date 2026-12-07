import type { RampOrder } from "../../db/ramp-order-store";

export function orderResponse(order: RampOrder) {
  return {
    id: order.id,
    leaseId: order.leaseId,
    status: order.status,
    currencyCode: order.currencyCode,
    fiatCents: order.fiatCents,
    cryptoAmount: order.cryptoAmount,
    cryptoTxHash: order.cryptoTxHash,
    createdAt: order.createdAt,
  };
}
