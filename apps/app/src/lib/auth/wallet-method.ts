const STORAGE_KEY = "domi.auth.walletMethod";

export type WalletMethod = "cavos" | "freighter";

export function rememberWalletMethod(method: WalletMethod): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(STORAGE_KEY, method);
}

export function readWalletMethod(): WalletMethod | null {
  if (typeof window === "undefined") {
    return null;
  }

  const value = window.sessionStorage.getItem(STORAGE_KEY);

  return value === "cavos" || value === "freighter" ? value : null;
}

export function clearWalletMethod(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.removeItem(STORAGE_KEY);
}
