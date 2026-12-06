export type Check<Reason extends string> = { ok: true } | { ok: false; reason: Reason };

export const passed = { ok: true } as const;

export function failed<Reason extends string>(reason: Reason): { ok: false; reason: Reason } {
  return { ok: false, reason };
}
