const MESSAGES: Record<string, string> = {
  unauthorized: "Su sesión venció. Inicie sesión de nuevo.",
  only_tenant_accepts_rules: "Solo la persona inquilina puede confirmar las reglas.",
  rules_already_accepted: "Las reglas de este alquiler ya fueron aceptadas.",
  only_host_proposes: "Solo la persona propietaria puede enviar la propuesta.",
  rules_not_accepted: "Primero la persona inquilina debe confirmar las reglas.",
  already_proposed: "La propuesta de este alquiler ya fue enviada.",
  only_tenant_accepts: "Solo la persona inquilina puede firmar el acuerdo.",
  not_proposed: "Todavía no hay una propuesta para firmar.",
  already_agreed: "Este acuerdo ya fue firmado por ambas partes.",
  missing_cavos_app_id: "Falta la configuración de acceso por correo. Avise al equipo de Fidu.",
  cavos_wallet_unavailable: "No se pudo abrir su cuenta vinculada. Inténtelo de nuevo.",
  cavos_session_missing:
    "No encontramos su sesión de correo en este dispositivo. Cierre sesión e inicie de nuevo.",
  already_submitted: "Esta firma ya se envió.",
  transaction_expired: "La firma venció. Inténtelo de nuevo.",
  lease_not_found: "No encontramos ese alquiler.",
  action_failed: "No se pudo completar la firma. Inténtelo de nuevo.",
};

export function formalizationErrorMessage(code: string): string {
  return MESSAGES[code] ?? "No se pudo completar la acción. Inténtelo de nuevo.";
}
