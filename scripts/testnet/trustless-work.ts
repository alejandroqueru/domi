import type { Keypair } from "@stellar/stellar-sdk";
import { requireTrustlessWorkApiKey, TRUSTLESS_WORK_API_URL } from "./config";
import { signXdr } from "./stellar";

const ESCROW_PATH = "/escrow/single-release/v2";

type BuildResponse = { unsignedXdr: string; contractId?: string };
type SendResponse = { txHash: string; contractId?: string; code?: string };

export type EscrowRoles = {
  approvers: string[];
  serviceProviders: string[];
  platform: string;
  releaseSigners: string[];
  disputeResolvers: string[];
  receiver: string;
  admin: string;
};

export type Escrow = { roles: EscrowRoles };

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${TRUSTLESS_WORK_API_URL}${path}`, {
    method,
    headers: { "content-type": "application/json", "x-api-key": requireTrustlessWorkApiKey() },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(`${method} ${path} failed with ${response.status}: ${text}`);
  }

  return JSON.parse(text);
}

export async function buildEscrowXdr(method: string, endpoint: string, body: unknown): Promise<BuildResponse> {
  return request<BuildResponse>(method, `${ESCROW_PATH}/${endpoint}`, body);
}

export async function sendSignedXdr(signedXdr: string): Promise<SendResponse> {
  return request<SendResponse>("POST", "/stellar/send-transaction", { signedXdr });
}

export async function buildAndSend(
  method: string,
  endpoint: string,
  body: unknown,
  signers: Keypair[],
): Promise<SendResponse & { builtContractId?: string }> {
  const built = await buildEscrowXdr(method, endpoint, body);

  const sent = await sendSignedXdr(signXdr(built.unsignedXdr, signers));

  return { ...sent, ...(built.contractId ? { builtContractId: built.contractId } : {}) };
}

export async function getEscrow(contractId: string): Promise<Escrow> {
  return request<Escrow>("GET", `${ESCROW_PATH}/${contractId}`);
}
