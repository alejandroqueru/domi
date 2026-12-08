import { clearPreferredRole, clearProfileDraft } from "./preferred-role";
import { clearWalletMethod } from "./wallet-method";
import { createCavosAuth } from "@/lib/wallets/cavos";

export function clearAuthClientState(): void {
  clearPreferredRole();
  clearProfileDraft();
  clearWalletMethod();
  createCavosAuth().clearStoredIdentity();
}
