import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const clientPackage = fileURLToPath(new URL("../../packages/lease-client", import.meta.url));

function run(command: string, args: string[]): void {
  execFileSync(command, args, { stdio: "inherit", shell: true });
}

export function generateLeaseClient(contractId: string): void {
  const outputDir = mkdtempSync(join(tmpdir(), "lease-client-"));

  try {
    run("npx", ["stellar-js", "generate", "--network", "testnet", "--contract-id", contractId, "--output-dir", outputDir, "--overwrite"]);

    rmSync(join(clientPackage, "src"), { recursive: true, force: true });
    cpSync(join(outputDir, "src"), join(clientPackage, "src"), { recursive: true });
  } finally {
    rmSync(outputDir, { recursive: true, force: true });
  }

  run("npx", ["tsc", "-p", join(clientPackage, "tsconfig.json")]);
}
