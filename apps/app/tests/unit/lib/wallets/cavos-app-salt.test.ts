import { describe, expect, test } from "vitest";
import { cavosAppSalt } from "@/lib/wallets/cavos-app-salt";

describe("cavosAppSalt", () => {
  test("scopes the Cavos wallet to the login email", () => {
    expect(cavosAppSalt("slobo.coding@gmail.com")).toBe("domi:slobo.coding@gmail.com");
    expect(cavosAppSalt("  Alberto@Correo.com ")).toBe("domi:alberto@correo.com");
  });

  test("gives Santiago and Alberto different wallet salts", () => {
    expect(cavosAppSalt("slobo.coding@gmail.com")).not.toBe(cavosAppSalt("alberto@correo.com"));
  });
});
