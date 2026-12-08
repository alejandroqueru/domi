import { Asset, BASE_FEE, Horizon, Operation, TransactionBuilder } from "@stellar/stellar-sdk";
import type { UsdcConversions } from "../../deps";
import { toWholeUnits } from "./asset-units";
import { describeUnsigned } from "./unsigned-transaction";

const TIMEOUT_SECONDS = 300;
const SLIPPAGE_BASIS_POINTS = 200;
const BASIS_POINTS = 10_000;
const DECIMALS = 7;

type ConversionConfig = { horizonUrl: string; usdcIssuer: string; networkPassphrase: string };

type HorizonBalance = {
  asset_type: string;
  asset_code?: string;
  asset_issuer?: string;
  balance?: string;
};

export function accountHasUsdcTrustline(balances: HorizonBalance[], usdcIssuer: string): boolean {
  return balances.some(
    (entry) =>
      entry.asset_type !== "native" &&
      entry.asset_code === "USDC" &&
      entry.asset_issuer === usdcIssuer,
  );
}

export function createUsdcConversions(config: ConversionConfig): UsdcConversions {
  const horizon = new Horizon.Server(config.horizonUrl);
  const usdc = new Asset("USDC", config.usdcIssuer);

  return {
    async buildXlmToUsdc({ wallet, usdcAmount }) {
      const destAmount = toWholeUnits(usdcAmount).toFixed(DECIMALS);
      const paths = await horizon.strictReceivePaths([Asset.native()], usdc, destAmount).call();
      const best = paths.records.find((record) => record.source_asset_type === "native");

      if (!best) {
        throw new Error("The network has no path from XLM to USDC right now");
      }

      const sendMax = (
        (Number(best.source_amount) * (BASIS_POINTS + SLIPPAGE_BASIS_POINTS)) /
        BASIS_POINTS
      ).toFixed(DECIMALS);
      const account = await horizon.loadAccount(wallet);
      const path = best.path.map((step) =>
        step.asset_type === "native"
          ? Asset.native()
          : new Asset(step.asset_code, step.asset_issuer),
      );

      const builder = new TransactionBuilder(account, {
        fee: BASE_FEE,
        networkPassphrase: config.networkPassphrase,
      });

      if (!accountHasUsdcTrustline(account.balances, config.usdcIssuer)) {
        builder.addOperation(Operation.changeTrust({ asset: usdc }));
      }

      const transaction = builder
        .addOperation(
          Operation.pathPaymentStrictReceive({
            sendAsset: Asset.native(),
            sendMax,
            destination: wallet,
            destAsset: usdc,
            destAmount,
            path,
          }),
        )
        .setTimeout(TIMEOUT_SECONDS)
        .build();

      return {
        ...describeUnsigned(transaction.toXDR(), config.networkPassphrase),
        xlmQuote: Number(best.source_amount),
        xlmMax: Number(sendMax),
      };
    },
  };
}
