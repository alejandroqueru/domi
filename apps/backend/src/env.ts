import { Keypair, StrKey } from "@stellar/stellar-sdk";
import { z } from "zod";

const MIN_SECRET_LENGTH = 32;
const TRUSTLESS_WORK_BETA_URL = "https://beta.api.trustlesswork.com";

const httpUrl = () => z.url({ protocol: /^https?$/ });
const optional = <T extends z.ZodType>(schema: T) => z.preprocess((value) => (value === "" ? undefined : value), schema.optional());
const secretKey = () => z.string().refine(StrKey.isValidEd25519SecretSeed, "Expected a Stellar secret key");
const publicKey = () => z.string().refine(StrKey.isValidEd25519PublicKey, "Expected a Stellar public key");
const contractId = () => z.string().refine(StrKey.isValidContract, "Expected a contract address");

function publicKeyOf(secret: string): string | null {
  return StrKey.isValidEd25519SecretSeed(secret) ? Keypair.fromSecret(secret).publicKey() : null;
}

const envSchema = z
  .object({
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    SESSION_SECRET: z.string().min(MIN_SECRET_LENGTH),
    STELLAR_HORIZON_URL: httpUrl(),
    NEXT_PUBLIC_APP_URL: httpUrl(),
    NEXT_PUBLIC_SUPABASE_URL: httpUrl(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
    NEXT_PUBLIC_STELLAR_NETWORK: z.enum(["testnet", "public"]),
    NEXT_PUBLIC_STELLAR_RPC_URL: httpUrl(),
    NEXT_PUBLIC_USDC_ISSUER: publicKey(),
    NEXT_PUBLIC_LEASE_CONTRACT_ID: contractId(),
    TRUSTLESS_WORK_API_URL: httpUrl().default(TRUSTLESS_WORK_BETA_URL),
    TRUSTLESS_WORK_API_KEY: z.string().min(1),
    WORKER_SECRET_KEY: secretKey(),
    SPONSOR_SECRET_KEY: secretKey(),
    ESCROW_ADMIN_PUBLIC_KEY: publicKey(),
    MEDIATION_PUBLIC_KEY: publicKey(),
    CRON_SECRET: z.string().min(MIN_SECRET_LENGTH),
    NEXT_PUBLIC_MOONPAY_PUBLISHABLE_KEY: optional(z.string().startsWith("pk_")),
    MOONPAY_SECRET_KEY: optional(z.string().startsWith("sk_")),
    MOONPAY_WEBHOOK_KEY: optional(z.string().min(1)),
    MOONPAY_WIDGET_URL: httpUrl().default("https://buy-sandbox.moonpay.com"),
    MOONPAY_API_URL: httpUrl().default("https://api.moonpay.com"),
    MOONPAY_CURRENCY_CODE: z.enum(["xlm", "usdc_xlm"]).default("xlm"),
    RAMPS_MOCK: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
    TEST_MODE: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
  })
  .superRefine((env, context) => {
    const operationalKeys = [
      publicKeyOf(env.WORKER_SECRET_KEY),
      publicKeyOf(env.SPONSOR_SECRET_KEY),
      env.ESCROW_ADMIN_PUBLIC_KEY,
    ];

    if (operationalKeys.includes(env.MEDIATION_PUBLIC_KEY)) {
      context.addIssue({
        code: "custom",
        path: ["MEDIATION_PUBLIC_KEY"],
        message: "The mediation key must differ from the worker, sponsor and admin keys",
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const invalidKeys = result.error.issues.map((issue) => issue.path.join("."));

    throw new Error(`Invalid environment variables: ${invalidKeys.join(", ")}`);
  }

  return result.data;
}
