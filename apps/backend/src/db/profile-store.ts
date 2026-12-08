import type { LeaseStatus } from "@domi/domain";
import { eq, or } from "drizzle-orm";
import type { Executor } from "./client";
import { identityDocument, leases, userRole, users } from "./schema";

type Optional<T> = T | null | undefined;

export type UserRole = (typeof userRole.enumValues)[number];

export type IdentityDocument = (typeof identityDocument.enumValues)[number];

export type ProfileChanges = {
  firstName?: Optional<string>;
  lastNames?: Optional<string>;
  email?: Optional<string>;
  role?: Optional<UserRole>;
  documentType?: Optional<IdentityDocument>;
  documentNumber?: Optional<string>;
};

const profileColumns = {
  id: users.id,
  walletAddress: users.walletAddress,
  firstName: users.firstName,
  lastNames: users.lastNames,
  email: users.email,
  role: users.role,
  documentType: users.documentType,
  documentNumber: users.documentNumber,
  photoPath: users.photoPath,
};

export function createProfileStore(db: Executor) {
  async function find(userId: string) {
    const [profile] = await db.select(profileColumns).from(users).where(eq(users.id, userId));

    if (!profile) {
      throw new Error(`User ${userId} has no profile`);
    }

    return profile;
  }

  async function updated(userId: string, values: Partial<typeof users.$inferInsert>) {
    const [profile] = await db.update(users).set(values).where(eq(users.id, userId)).returning(profileColumns);

    if (!profile) {
      throw new Error(`User ${userId} was not updated`);
    }

    return profile;
  }

  return {
    find,

    update(userId: string, changes: ProfileChanges) {
      const values = Object.fromEntries(Object.entries(changes).filter(([, value]) => value !== undefined));

      return Object.keys(values).length === 0 ? find(userId) : updated(userId, values);
    },

    setPhoto: (userId: string, photoPath: string | null) => updated(userId, { photoPath }),

    async leaseStatuses(userId: string): Promise<LeaseStatus[]> {
      const rows = await db
        .select({ status: leases.status })
        .from(leases)
        .where(or(eq(leases.hostId, userId), eq(leases.tenantId, userId)));

      return rows.map((row) => row.status);
    },

    async isWalletTaken(walletAddress: string): Promise<boolean> {
      const [owner] = await db.select({ id: users.id }).from(users).where(eq(users.walletAddress, walletAddress));

      return owner !== undefined;
    },

    async isEmailRegistered(email: string): Promise<boolean> {
      const normalized = email.trim().toLowerCase();
      const [owner] = await db.select({ id: users.id }).from(users).where(eq(users.email, normalized));

      return owner !== undefined;
    },

    changeWallet: (userId: string, walletAddress: string) => updated(userId, { walletAddress }),
  };
}

export type ProfileStore = ReturnType<typeof createProfileStore>;
export type Profile = Awaited<ReturnType<ProfileStore["find"]>>;
