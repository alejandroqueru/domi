import type { DomiClient } from "@domi/backend/client";
import { normalizeEmail } from "./email";
import { readProfileDraftForEmail, type ProfileDraft } from "./preferred-role";

type DraftReader = {
  readDraft: (email: string) => ProfileDraft | null;
};

export async function assertCanRequestLoginCode(
  api: DomiClient,
  email: string,
  options: DraftReader = { readDraft: readProfileDraftForEmail },
): Promise<void> {
  const normalized = normalizeEmail(email);

  if (options.readDraft(normalized)) {
    return;
  }

  const response = await api.auth.email.$post({ json: { email: normalized } });

  if (response.ok) {
    return;
  }

  throw new Error("account_not_found");
}
