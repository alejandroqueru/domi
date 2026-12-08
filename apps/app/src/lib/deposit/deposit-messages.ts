const MESSAGES: Record<string, string> = {
  unauthorized: "Su sesión venció. Inicie sesión de nuevo.",
  only_tenant_deposits: "Solo la persona inquilina puede pagar el depósito.",
  not_agreed: "Primero ambas partes deben firmar el acuerdo.",
  already_deposited: "El depósito de este alquiler ya fue pagado.",
  lease_not_found: "No encontramos ese alquiler.",
  already_submitted: "Esta firma ya se envió.",
  transaction_expired: "La firma venció. Inténtelo de nuevo.",
  missing_cavos_app_id: "Falta la configuración de acceso por correo. Avise al equipo de Fidu.",
  cavos_wallet_unavailable: "No se pudo abrir su cuenta vinculada. Inténtelo de nuevo.",
  balance_unavailable: "No pudimos consultar su saldo. Inténtelo de nuevo.",
  ramps_not_configured: "La compra con tarjeta no está disponible por ahora.",
  invalid_order: "Revise el monto e inténtelo de nuevo.",
  order_not_found: "No encontramos esa compra.",
  mock_off: "Esta compra simulada no está disponible.",
  mock_funding_unavailable: "La acreditación simulada no está disponible por ahora.",
  mock_funding_failed: "No pudimos acreditar el saldo en la red de prueba. Inténtelo de nuevo.",
  lease_not_in_usdc: "Este alquiler no usa dólares digitales USDC.",
  amount_above_lease_needs: "Ese monto supera lo que este alquiler necesita.",
  conversion_unavailable: "No se pudo armar la conversión. Inténtelo de nuevo.",
  invalid_conversion: "Revise el monto a convertir e inténtelo de nuevo.",
  submission_failed:
    "La red rechazó la firma. Si acababa de comprar XLM, vuelva a convertir; puede hacer falta abrir la línea de dólares digitales.",
  transaction_mismatch: "La firma no coincide con la operación preparada. Inténtelo de nuevo.",
  follow_up_failed: "La operación se envió, pero no pudimos confirmar el siguiente paso.",
  transaction_not_found: "No encontramos esa operación para firmar.",
};

export function depositErrorMessage(code: string): string {
  return MESSAGES[code] ?? "No se pudo completar la acción. Inténtelo de nuevo.";
}
