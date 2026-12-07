import { normalizeEmail, validateEmail, type EmailError } from "./email";

export type AccountRole = "tenant" | "host";

export type CreateAccountInput = {
  role: AccountRole | null;
  fullName: string;
  documentNumber: string;
  email: string;
};

export type CreateAccountFieldErrors = {
  role?: "role_required";
  fullName?: "full_name_required";
  documentNumber?: "document_required";
  email?: EmailError;
};

export function validateCreateAccountForm(input: CreateAccountInput): CreateAccountFieldErrors {
  const errors: CreateAccountFieldErrors = {};

  if (!input.role) {
    errors.role = "role_required";
  }

  if (!input.fullName.trim()) {
    errors.fullName = "full_name_required";
  }

  if (!input.documentNumber.trim()) {
    errors.documentNumber = "document_required";
  }

  const emailError = validateEmail(input.email);

  if (emailError) {
    errors.email = emailError;
  }

  return errors;
}

export function normalizeCreateAccountInput(input: CreateAccountInput): CreateAccountInput {
  return {
    role: input.role,
    fullName: input.fullName.trim(),
    documentNumber: input.documentNumber.trim(),
    email: normalizeEmail(input.email),
  };
}
