export type AccountSigners = { mediumThreshold: number; signers: { key: string; weight: number }[] };

export type ReadAccountSigners = (address: string) => Promise<AccountSigners | null>;

export type User = { id: string; walletAddress: string };

export type UserStore = { findOrCreateByWallet(walletAddress: string): Promise<User> };

export type AppDeps = {
  sessionSecret: string;
  now: () => Date;
  readAccountSigners: ReadAccountSigners;
  users: UserStore;
};
