import "./polyfills";
import { Cavos, CavosAuth } from "@cavos/kit";
import { Buffer } from "buffer";
import { Address, Asset, nativeToScVal, Networks } from "@stellar/stellar-sdk";

const APP_SALT = "domi";
const USDC_CODE = "USDC";
const USDC_ISSUER = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";
const USDC = new Asset(USDC_CODE, USDC_ISSUER);
const USDC_CONTRACT_ID = USDC.contractId(Networks.TESTNET);
const TRANSFER_STROOPS = 1_000_000n;

const appId = import.meta.env.NEXT_PUBLIC_CAVOS_APP_ID;
const auth = new CavosAuth({ appId });

type CavosSession = Awaited<ReturnType<typeof Cavos.connect>>;
type StellarWallet = Extract<ReturnType<CavosSession["wallet"]>, { chain: "stellar" }>;
let wallet: StellarWallet | undefined;

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);

  if (!found) {
    throw new Error(`Missing element #${id}`);
  }

  return found as T;
}

function log(message: string, data?: unknown): void {
  const line = data === undefined ? message : `${message} ${JSON.stringify(data, null, 2)}`;

  element("log").textContent += `${line}\n\n`;
}

function requireWallet(): StellarWallet {
  if (!wallet) {
    throw new Error("Primero inicie sesión");
  }

  return wallet;
}

async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(text);
  }

  return JSON.parse(text);
}

function onClick(id: string, action: () => Promise<void>): void {
  element(id).addEventListener("click", async () => {
    try {
      await action();
    } catch (error) {
      log(`ERROR en ${id}:`, String(error));
    }
  });
}

onClick("send-code", async () => {
  await auth.sendOtp(element<HTMLInputElement>("email").value);

  log("Código enviado. Revise su correo.");
});

onClick("verify-code", async () => {
  const email = element<HTMLInputElement>("email").value;
  const code = element<HTMLInputElement>("code").value;

  if (code) {
    await auth.verifyOtp(email, code);
  }

  const session = await Cavos.connect({
    chains: ["stellar"],
    defaultChain: "stellar",
    network: "testnet",
    appSalt: APP_SALT,
    auth,
    appId,
  });

  const stellarWallet = session.wallet("stellar");

  if (stellarWallet.chain !== "stellar") {
    throw new Error("Cavos did not return a Stellar wallet");
  }

  wallet = stellarWallet;

  log("Sesión iniciada:", { address: stellarWallet.address, status: stellarWallet.status });
});

onClick("check-4", async () => {
  const current = requireWallet();

  await current.create();
  const trustlineHash = await current.addTrustline({ code: USDC_CODE, issuer: USDC_ISSUER });

  log("Prueba 4, trustline creada:", { trustlineHash, account: await api(`/account/${current.address}`) });
});

onClick("check-3a", async () => {
  const current = requireWallet();

  const { contractId, unsignedXdr } = await api<{ contractId: string; unsignedXdr: string }>("/fund-check", {
    address: current.address,
  });
  const signedXdr = await current.signXdr(unsignedXdr);
  const { hash } = await api<{ hash: string }>("/submit-fee-bump", { signedXdr });

  log("Prueba 3a, fondeo firmado con Cavos y enviado con fee-bump:", {
    contractId,
    hash,
    account: await api(`/account/${current.address}`),
  });
});

onClick("check-3b", async () => {
  const current = requireWallet();

  const { settlement, contractId, landlordSignedXdr } = await api<{
    settlement: string;
    contractId: string;
    landlordSignedXdr: string;
  }>("/settlement-check", { address: current.address });
  const signedXdr = await current.signXdr(landlordSignedXdr);
  const sent = await api("/submit", { signedXdr });

  log("Prueba 3b, reparto firmado por Cavos + propietario:", { settlement, contractId, sent });
});

onClick("check-5", async () => {
  const current = requireWallet();
  const { landlord } = await api<{ landlord: string }>("/landlord");

  const hash = await current.invokeContract({
    contractId: USDC_CONTRACT_ID,
    method: "transfer",
    args: [
      new Address(current.address).toScVal(),
      new Address(landlord).toScVal(),
      nativeToScVal(TRANSFER_STROOPS, { type: "i128" }),
    ],
  });

  log("Prueba 5, invokeContract patrocinado:", { hash, account: await api(`/account/${current.address}`) });
});

onClick("check-5b", async () => {
  const current = requireWallet();
  const { contractId, leaseId, rulesHash, month } = await api<{
    contractId: string;
    leaseId: string;
    rulesHash: string;
    month: number;
  }>("/lease-check", { address: current.address });
  const leaseIdValue = nativeToScVal(Buffer.from(leaseId, "hex"));

  const acceptHash = await current.invokeContract({
    contractId,
    method: "accept_lease",
    args: [leaseIdValue, nativeToScVal(Buffer.from(rulesHash, "hex"))],
  });

  const rentHash = await current.invokeContract({
    contractId,
    method: "pay_rent",
    args: [leaseIdValue, nativeToScVal(month, { type: "u32" })],
  });

  log("Prueba 5b, Domi Lease con invokeContract:", {
    acceptHash,
    rentHash,
    lease: await api(`/lease/${leaseId}`),
    account: await api(`/account/${current.address}`),
  });
});
