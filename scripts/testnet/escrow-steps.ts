import type { Keypair } from "@stellar/stellar-sdk";
import type { Accounts } from "./accounts";
import { USDC } from "./config";
import { readUsdcBalance } from "./stellar";
import { buildAndSend, buildEscrowXdr, type EscrowRoles } from "./trustless-work";

export const DEPOSIT_USDC = 1;
const USDC_STEP = 1e7;

export function leaseRoles(accounts: Accounts, overrides: Partial<EscrowRoles> = {}): EscrowRoles {
  return {
    approvers: [accounts.worker.publicKey()],
    serviceProviders: [accounts.landlord.publicKey()],
    platform: accounts.worker.publicKey(),
    releaseSigners: [accounts.worker.publicKey()],
    disputeResolvers: [accounts.settlement.publicKey()],
    receiver: accounts.tenant.publicKey(),
    admin: accounts.admin.publicKey(),
    ...overrides,
  };
}

export function escrowFields(title: string, roles: EscrowRoles) {
  return {
    engagementId: `domi-check-${Date.now()}`,
    title,
    description: "Domi testnet check",
    amount: DEPOSIT_USDC,
    platformFee: 0,
    roles,
    milestones: [{ description: "Fin del alquiler", approvalsTarget: 1 }],
    trustline: { symbol: USDC.getCode(), address: USDC.getIssuer() },
  };
}

export async function deployEscrow(accounts: Accounts, title: string, roles: EscrowRoles): Promise<string> {
  const response = await buildAndSend(
    "POST",
    "deploy",
    { signer: accounts.worker.publicKey(), ...escrowFields(title, roles) },
    [accounts.worker],
  );

  const contractId = response.contractId ?? response.builtContractId;

  if (!contractId) {
    throw new Error(`Deploy returned no contract id: ${JSON.stringify(response)}`);
  }

  return contractId;
}

export async function fundEscrow(contractId: string, funder: Keypair): Promise<void> {
  await buildAndSend("POST", "fund", { contractId, signer: funder.publicKey(), amount: DEPOSIT_USDC }, [funder]);
}

export async function openDispute(contractId: string, disputer: Keypair): Promise<void> {
  await buildAndSend(
    "POST",
    "dispute",
    { contractId, signer: disputer.publicKey(), reason: "Domi testnet check" },
    [disputer],
  );
}

export async function buildHalfSplit(accounts: Accounts, contractId: string, resolver: string): Promise<string> {
  const balance = await readUsdcBalance(contractId, accounts.worker.publicKey());
  const tenantShare = Math.floor((balance / 2) * USDC_STEP) / USDC_STEP;
  const landlordShare = Math.round((balance - tenantShare) * USDC_STEP) / USDC_STEP;

  const built = await buildEscrowXdr("POST", "resolve-dispute", {
    contractId,
    disputeResolver: resolver,
    distributions: [
      { address: accounts.tenant.publicKey(), amount: tenantShare },
      { address: accounts.landlord.publicKey(), amount: landlordShare },
    ],
  });

  return built.unsignedXdr;
}
