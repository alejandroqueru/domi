import { createHash, randomBytes } from "node:crypto";
import type { Client } from "@domi/lease-client";
import type { AssembledTransaction, Result } from "@stellar/stellar-sdk/contract";

const MONTHS_PER_YEAR = 12;
const LEASE_MONTHS = 12;

type Step<T> = Promise<AssembledTransaction<Result<T>>>;

export type LeaseCurrency = "Usdc" | "Xlm";

export type ProposedLease = { leaseId: Buffer; rulesHash: Buffer; firstMonth: number };

export function hashOf(label: string): Buffer {
  return createHash("sha256").update(`${label}-${randomBytes(8).toString("hex")}`).digest();
}

export function yearMonth(date: Date, monthsAhead: number): number {
  const index = date.getUTCFullYear() * MONTHS_PER_YEAR + date.getUTCMonth() + monthsAhead;

  return Math.floor(index / MONTHS_PER_YEAR) * 100 + (index % MONTHS_PER_YEAR) + 1;
}

export async function send<T>(label: string, step: Step<T>): Promise<T> {
  const sent = await (await step).signAndSend();
  const result = sent.result;

  if (result.isErr()) {
    throw new Error(`${label} failed: ${result.unwrapErr().message}`);
  }

  console.log(`✓ ${label} (${sent.sendTransactionResponse?.hash ?? "sin hash"})`);

  return result.unwrap();
}

export async function read<T>(step: Step<T>): Promise<T> {
  return (await step).result.unwrap();
}

export async function proposeTestLease(
  landlord: Client,
  parties: { landlord: string; tenant: string },
  rent: bigint,
  now: Date,
  currency: LeaseCurrency = "Usdc",
): Promise<ProposedLease> {
  const leaseId = randomBytes(16);
  const rulesHash = hashOf("reglas");
  const firstMonth = yearMonth(now, 0);

  await send(
    "El anfitrión propone el acuerdo",
    landlord.propose_lease({
      lease_id: leaseId,
      terms: {
        ...parties,
        currency: { tag: currency, values: undefined },
        rent,
        deposit: rent,
        payment_day: 28,
        first_month: firstMonth,
        last_month: yearMonth(now, LEASE_MONTHS - 1),
        review_days: 3,
        claim_days: 15,
        late_fee: { tag: "Percent", values: [500] },
        grace_days: 3,
        rules_hash: rulesHash,
      },
    }),
  );

  return { leaseId, rulesHash, firstMonth };
}
