const MESSAGES: Record<string, string> = {
  email_required: "Ingrese su correo electrónico.",
  email_invalid: "Ingrese un correo electrónico válido.",
  code_required: "Ingrese el código que le enviamos.",
  role_required: "Elija cómo va a usar Fidu.",
  full_name_required: "Ingrese su nombre completo.",
  document_required: "Ingrese su cédula, DIMEX o pasaporte.",
  unauthorized: "Su sesión venció. Inicie sesión de nuevo.",
  invalid_signature: "No se pudo verificar su identidad. Inténtelo de nuevo.",
  challenge_expired: "El código de acceso venció. Solicite uno nuevo.",
  challenge_invalid: "El código de acceso no es válido. Solicite uno nuevo.",
  missing_cavos_app_id: "Falta la configuración de acceso por correo. Avise al equipo de Fidu.",
  cavos_wallet_unavailable: "No se pudo abrir su cuenta. Inténtelo de nuevo.",
};

export function authErrorMessage(code: string): string {
  return MESSAGES[code] ?? "No se pudo completar la acción. Inténtelo de nuevo.";
}
