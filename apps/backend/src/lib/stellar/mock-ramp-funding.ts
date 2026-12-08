import { Asset, BASE_FEE, Horizon, Keypair, Operation, TransactionBuilder } from "@stellar/stellar-sdk";
import { toSmallestUnits } from "./asset-units";

const CENTS_PER_DOLLAR = 100;
const TIMEOUT_SECONDS = 60;

export type MockRampCredit = {
  cryptoAmount: number;
  cryptoTxHash: string;
};

export type MockRampFundingRequest = {
  walletAddress: string;
  fiatCents: number;
};

type MockRampFunderConfig = {
  horizonUrl: string;
  sponsor: Keypair;
  networkPassphrase: string;
};

export function mockRampWholeXlm(fiatCents: number): number {
  return fiatCents / CENTS_PER_DOLLAR;
}

export function mockRampCryptoAmount(fiatCents: number): number {
  return toSmallestUnits(mockRampWholeXlm(fiatCents));
}

export function createMockRampFunder(
  config: MockRampFunderConfig,
): (request: MockRampFundingRequest) => Promise<MockRampCredit> {
  const horizon = new Horizon.Server(config.horizonUrl);

  return async (request) => {
    const amount = mockRampWholeXlm(request.fiatCents);
    const source = await horizon.loadAccount(config.sponsor.publicKey());

    const transaction = new TransactionBuilder(source, {
      fee: BASE_FEE,
      networkPassphrase: config.networkPassphrase,
    })
      .addOperation(
        Operation.payment({
          destination: request.walletAddress,
          asset: Asset.native(),
          amount: amount.toFixed(7),
        }),
      )
      .setTimeout(TIMEOUT_SECONDS)
      .build();

    transaction.sign(config.sponsor);

    const submitted = await horizon.submitTransaction(transaction);

    return {
      cryptoAmount: toSmallestUnits(amount),
      cryptoTxHash: submitted.hash,
    };
  };
}
