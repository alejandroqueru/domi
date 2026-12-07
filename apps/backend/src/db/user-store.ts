import { and, eq, sql } from "drizzle-orm";
import type { User, UserStore } from "../deps";
import type { Executor } from "./client";
import { users } from "./schema";

export function createUserStore(db: Executor): UserStore {
  return {
    async findOrCreateByWallet(walletAddress: string): Promise<User> {
      const [user] = await db
        .insert(users)
        .values({ walletAddress })
        .onConflictDoUpdate({ target: users.walletAddress, set: { walletAddress: sql`excluded.wallet_address` } })
        .returning({ id: users.id, walletAddress: users.walletAddress });

      if (!user) {
        throw new Error(`Could not find or create the user for ${walletAddress}`);
      }

      return user;
    },

    async exists(user: User): Promise<boolean> {
      const [found] = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.id, user.id), eq(users.walletAddress, user.walletAddress)));

      return found !== undefined;
    },
  };
}
