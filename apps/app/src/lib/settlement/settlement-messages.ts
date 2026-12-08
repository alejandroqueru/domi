const MESSAGES: Record<string, string> = {
  unauthorized: "Su sesión venció. Inicie sesión de nuevo.",
  lease_not_found: "No encontramos ese alquiler.",
  settlement_not_found: "Todavía no hay un reparto del depósito para firmar.",
  lease_not_finished: "El alquiler todavía no está en cierre.",
  before_deadline: "Todavía no vence el plazo de reclamos para cerrar el depósito.",
  open_claims: "Todavía hay reclamos abiertos. Resuélvalos antes del cierre.",
  exceeds_deposit: "Los descuentos superan el depósito. Revise los reclamos.",
  already_submitted: "Este reparto ya se envió.",
  transaction_expired: "El plazo para firmar venció. Intente iniciar el cierre de nuevo.",
  transaction_mismatch: "La firma no corresponde a este reparto. Inténtelo de nuevo.",
  submission_failed: "No se pudo enviar el reparto a la red. Inténtelo de nuevo.",
  follow_up_failed: "El reparto se envió, pero faltó registrar el cierre. Avise al equipo de Fidu.",
  sign_first: "Firme el reparto antes de pedir mediación.",
  signing_window_open: "Todavía hay plazo para que la otra parte firme.",
  mediation_already_requested: "La mediación de este reparto ya fue solicitada.",
  missing_cavos_app_id: "Falta la configuración de acceso por correo. Avise al equipo de Fidu.",
  cavos_wallet_unavailable: "No se pudo abrir su cuenta vinculada. Inténtelo de nuevo.",
};

export function settlementErrorMessage(code: string): string {
  return MESSAGES[code] ?? "No se pudo completar el cierre. Inténtelo de nuevo.";
}
