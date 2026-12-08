const MESSAGES: Record<string, string> = {
  unauthorized: "Su sesión venció. Inicie sesión de nuevo.",
  only_mediator: "Solo la cuenta de mediación de Fidu puede usar este panel.",
  claim_not_found: "No encontramos ese reclamo.",
  not_awaiting_mediation: "Este caso ya no espera una decisión de mediación.",
  not_awaiting_decision: "Ese pago ya no espera una decisión.",
  no_refund_pending: "No hay una devolución pendiente para este reclamo.",
  settlement_not_found: "No encontramos ese reparto.",
  invalid_decision: "Escriba un motivo de al menos 20 caracteres.",
  already_submitted: "Esta firma ya se envió.",
  transaction_expired: "La firma venció. Intente la decisión de nuevo.",
  missing_cavos_app_id: "Falta la configuración de acceso por correo. Avise al equipo de Fidu.",
  cavos_wallet_unavailable: "No se pudo abrir su cuenta vinculada. Inténtelo de nuevo.",
};

export function mediationErrorMessage(code: string): string {
  return MESSAGES[code] ?? "No se pudo completar la mediación. Inténtelo de nuevo.";
}
