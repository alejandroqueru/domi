import type { InvitationStore } from "./db/invitation-store";
import type { LeaseStore } from "./db/lease-store";
import type { PropertyStore } from "./db/property-store";
import type { FileUploader } from "./lib/supabase/evidence-storage";
import type { UrlSigner } from "./lib/supabase/url-signer";

export type AccountSigners = { mediumThreshold: number; signers: { key: string; weight: number }[] };

export type ReadAccountSigners = (address: string) => Promise<AccountSigners | null>;

export type User = { id: string; walletAddress: string };

export type UserStore = { findOrCreateByWallet(walletAddress: string): Promise<User> };

export type FileStorage = { upload: FileUploader; signUrls: UrlSigner };

export type AppDeps = {
  sessionSecret: string;
  now: () => Date;
  appUrl: string;
  readAccountSigners: ReadAccountSigners;
  users: UserStore;
  properties: PropertyStore;
  leases: LeaseStore;
  invitations: InvitationStore;
  files: FileStorage;
};
