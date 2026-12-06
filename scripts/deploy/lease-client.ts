import "../testnet/config";
import { generateLeaseClient } from "./generate-client";

const contractId = process.env.NEXT_PUBLIC_LEASE_CONTRACT_ID;

if (!contractId) {
  throw new Error("NEXT_PUBLIC_LEASE_CONTRACT_ID is missing in .env.local");
}

generateLeaseClient(contractId);
