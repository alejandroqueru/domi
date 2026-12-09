import { normalizeEmail, validateEmail } from "@/lib/auth/email";

export type IdentityDocumentType = "cedula" | "dimex" | "pasaporte";

export type ProfileFormInput = {
  firstName: string;
  lastNames: string;
  email: string;
  documentType: IdentityDocumentType | "";
  documentNumber: string;
};

export type ProfileFormErrors = {
  firstName?: "first_name_required";
  email?: "email_required" | "email_invalid";
  documentType?: "document_type_required";
};

export type NormalizedProfilePatch = {
  firstName: string;
  lastNames: string | null;
  email: string;
  documentType: IdentityDocumentType | null;
  documentNumber: string | null;
};

export function validateProfileForm(input: ProfileFormInput): ProfileFormErrors {
  const errors: ProfileFormErrors = {};

  if (!input.firstName.trim()) {
    errors.firstName = "first_name_required";
  }

  const emailError = validateEmail(input.email);

  if (emailError) {
    errors.email = emailError;
  }

  if (input.documentNumber.trim() && !input.documentType) {
    errors.documentType = "document_type_required";
  }

  return errors;
}

export function normalizeProfileFormInput(input: ProfileFormInput): NormalizedProfilePatch {
  const documentNumber = input.documentNumber.trim();
  const documentType = input.documentType || null;

  return {
    firstName: input.firstName.trim(),
    lastNames: input.lastNames.trim() || null,
    email: normalizeEmail(input.email),
    documentType: documentNumber ? documentType : null,
    documentNumber: documentNumber || null,
  };
}
