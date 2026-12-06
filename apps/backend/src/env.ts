import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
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
