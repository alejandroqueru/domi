import { Operation } from "@stellar/stellar-sdk";
import { Hono } from "hono";
import { loadAccounts } from "../accounts";
import { USDC } from "../config";
import { buildHalfSplit, DEPOSIT_USDC, deployEscrow, fundEscrow, leaseRoles, openDispute } from "../escrow-steps";
import { createSettlement } from "../settlement";
import { describeAccount, signXdr, submitOperations, submitWithFeeBump } from "../stellar";
import { buildEscrowXdr, sendSignedXdr } from "../trustless-work";

const USDC_SENT_TO_CAVOS = "2";

const accounts = loadAccounts();

type AddressBody = { address: string };
type SignedBody = { signedXdr: string };

export const api = new Hono()
  .basePath("/api")
  .get("/landlord", (context) => context.json({ landlord: accounts.landlord.publicKey() }))
  .get("/account/:address", async (context) => context.json(await describeAccount(context.req.param("address"))))
  .post("/fund-check", async (context) => {
    const { address } = await context.req.json<AddressBody>();

    await submitOperations(accounts.tenant, [
      Operation.payment({ destination: address, asset: USDC, amount: USDC_SENT_TO_CAVOS }),
    ]);

    const contractId = await deployEscrow(accounts, "Check 3a: Cavos funds", leaseRoles(accounts, { receiver: address }));
    const built = await buildEscrowXdr("POST", "fund", { contractId, signer: address, amount: DEPOSIT_USDC });

    return context.json({ contractId, unsignedXdr: built.unsignedXdr });
  })
  .post("/submit-fee-bump", async (context) => {
    const { signedXdr } = await context.req.json<SignedBody>();

    return context.json({ hash: await submitWithFeeBump(signedXdr, accounts.worker) });
  })
  .post("/settlement-check", async (context) => {
    const { address } = await context.req.json<AddressBody>();

    const settlement = await createSettlement({
      mediation: accounts.mediation.publicKey(),
      tenant: address,
      landlord: accounts.landlord.publicKey(),
    });

    const contractId = await deployEscrow(
      accounts,
      "Check 3b: Cavos co-signs the settlement",
      leaseRoles(accounts, { disputeResolvers: [settlement] }),
    );

    await fundEscrow(contractId, accounts.tenant);
    await openDispute(contractId, accounts.tenant);

    const unsignedXdr = await buildHalfSplit(accounts, contractId, settlement);

    return context.json({ settlement, contractId, landlordSignedXdr: signXdr(unsignedXdr, [accounts.landlord]) });
  })
  .post("/submit", async (context) => {
    const { signedXdr } = await context.req.json<SignedBody>();

    return context.json(await sendSignedXdr(signedXdr));
  });
