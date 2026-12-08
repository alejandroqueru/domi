import { clearCachedAccountSummary } from "./account-summary";
import { clearPreferredRole, clearProfileDraft } from "./preferred-role";
import { clearWalletMethod } from "./wallet-method";
import { createCavosAuth } from "@/lib/wallets/cavos";

export function clearAuthClientState(): void {
  clearPreferredRole();
  clearProfileDraft();
  clearCachedAccountSummary();
  clearWalletMethod();
  createCavosAuth().clearStoredIdentity();
}
