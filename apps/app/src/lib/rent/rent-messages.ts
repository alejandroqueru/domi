const MESSAGES: Record<string, string> = {
  unauthorized: "Su sesión venció. Inicie sesión de nuevo.",
  lease_not_found: "No encontramos ese alquiler.",
  month_not_found: "No encontramos esa cuota.",
  only_tenant: "Solo la persona inquilina puede pagar esta cuota.",
  only_host: "Solo la persona propietaria puede confirmar este pago.",
  lease_not_active: "El alquiler todavía no está activo para cobrar renta.",
  already_paid: "Esta cuota ya está pagada o en revisión.",
  invalid_receipt: "Adjunte un comprobante válido y la fecha de pago.",
  receipt_type_not_supported: "Use un comprobante en PDF, JPG, PNG o XML.",
  file_too_large: "El comprobante es demasiado pesado. Use un archivo más liviano.",
  nothing_to_confirm: "No hay un comprobante pendiente de confirmación.",
  nothing_to_decide: "Todavía no hay una decisión pendiente para esta cuota.",
  landlord_still_has_time: "La persona propietaria todavía tiene plazo para confirmar.",
  balance_unavailable: "No pudimos consultar su saldo. Inténtelo de nuevo.",
  already_submitted: "Esta firma ya se envió.",
  transaction_expired: "La firma venció. Inténtelo de nuevo.",
  missing_cavos_app_id: "Falta la configuración de acceso por correo. Avise al equipo de Fidu.",
  cavos_wallet_unavailable: "No se pudo abrir su cuenta vinculada. Inténtelo de nuevo.",
};

export function rentErrorMessage(code: string): string {
  return MESSAGES[code] ?? "No se pudo completar la acción. Inténtelo de nuevo.";
}
