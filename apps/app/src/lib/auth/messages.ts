const MESSAGES: Record<string, string> = {
  email_required: "Ingrese su correo electrónico.",
  email_invalid: "Ingrese un correo electrónico válido.",
  code_required: "Ingrese el código que le enviamos.",
  code_rejected: "Ese código es incorrecto o ya venció. Solicite uno nuevo.",
  code_cooldown: "Acabamos de enviarle un código. Espere un minuto antes de pedir otro.",
  rate_limited: "Demasiados intentos. Espere unos minutos e inténtelo de nuevo.",
  otp_session_missing: "El acceso por correo se reinició. Solicite un código nuevo.",
  email_undeliverable: "Ese proveedor de correo aún no está disponible para el acceso.",
  email_unavailable: "El acceso por correo no está disponible ahora. Inténtelo más tarde.",
  role_required: "Elija cómo va a usar Fidu.",
  full_name_required: "Ingrese su nombre completo.",
  first_name_required: "Ingrese su nombre.",
  document_required: "Ingrese su cédula, DIMEX o pasaporte.",
  document_type_required: "Elija el tipo de documento.",
  unauthorized: "Su sesión venció. Inicie sesión de nuevo.",
  invalid_signature: "No se pudo verificar su identidad. Inténtelo de nuevo.",
  challenge_expired: "El código de acceso venció. Solicite uno nuevo.",
  challenge_invalid: "El código de acceso no es válido. Solicite uno nuevo.",
  missing_cavos_app_id: "Falta la configuración de acceso por correo. Avise al equipo de Fidu.",
  cavos_wallet_unavailable: "No se pudo abrir su cuenta. Inténtelo de nuevo.",
  cavos_device_approval_required:
    "Esta cuenta necesita aprobar este dispositivo. Use el mismo navegador donde la creó o complete la aprobación de Cavos.",
  email_account_mismatch:
    "Este correo no corresponde a la cuenta de este dispositivo. Use el correo registrado o cree la cuenta en otro navegador.",
  account_not_found: "No encontramos una cuenta con ese correo. Cree una cuenta para continuar.",
  profile_update_failed: "No se pudo guardar su perfil. Inténtelo de nuevo.",
  property_create_failed: "No se pudo crear la vivienda. Inténtelo de nuevo.",
  property_photo_upload_failed: "La vivienda se creó, pero no se pudieron subir las fotos. Inténtelo de nuevo.",
  photo_type_not_supported: "Use fotos en JPEG, PNG, WebP o HEIC.",
  photo_too_large: "Cada foto puede pesar hasta 10 MB.",
  photo_missing: "Seleccione al menos una foto válida.",
  lease_create_failed: "La vivienda se creó, pero no se pudo abrir el alquiler.",
  property_has_open_lease: "Esta vivienda ya tiene un alquiler abierto.",
  property_not_found: "No encontramos esa vivienda.",
};

const MESSAGE_ALIASES: Record<string, string> = {
  "That code is wrong or has expired. Request a new one.": "code_rejected",
  "A code was just sent to this address. Wait a minute before requesting another.": "code_cooldown",
  "Too many attempts. Try again in a few minutes.": "rate_limited",
  "This email provider is not supported yet.": "email_undeliverable",
  "Email sign-in is unavailable right now. Try again later.": "email_unavailable",
  "Sign-in is unavailable right now. Try again later.": "email_unavailable",
  "kit/auth: no sign-in in progress. Sign in again.": "otp_session_missing",
};

export function authErrorMessage(code: string): string {
  const normalized = MESSAGE_ALIASES[code] ?? code;

  return MESSAGES[normalized] ?? "No se pudo completar la acción. Inténtelo de nuevo.";
}
