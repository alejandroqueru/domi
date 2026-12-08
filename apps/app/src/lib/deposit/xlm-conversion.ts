export function usdcDepositShortfall(depositAmount: number, usdcBalance: number): number {
  return Math.max(0, depositAmount - usdcBalance);
}

export function shouldOfferXlmConversion(input: {
  currency: "USDC" | "XLM";
  shortfall: number;
  xlmBalance: number;
}): boolean {
  return input.currency === "USDC" && input.shortfall > 0 && input.xlmBalance > 0;
}
