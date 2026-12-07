import type { DepositSettlement } from "../../db/deposit-settlement-store";

export function settlementResponse(settlement: DepositSettlement) {
  return {
    toTenant: settlement.toTenant,
    toLandlord: settlement.toLandlord,
    xdr: settlement.unsignedXdr,
    expiresAt: settlement.expiresAt,
    tenantSigned: settlement.tenantSignedAt !== null,
    landlordSigned: settlement.landlordSignedAt !== null,
    mediationRequested: settlement.mediationRequestedBy !== null,
    released: settlement.submittedAt !== null,
  };
}
