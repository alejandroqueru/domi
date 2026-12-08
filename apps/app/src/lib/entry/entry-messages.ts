const MESSAGES: Record<string, string> = {
  unauthorized: "Su sesión venció. Inicie sesión de nuevo.",
  lease_not_found: "No encontramos ese alquiler.",
  only_host_uploads_inventory: "Solo la persona propietaria puede subir el inventario.",
  only_host_delivers_keys: "Solo la persona propietaria puede registrar la entrega.",
  only_tenant_confirms_entry: "Solo la persona inquilina puede confirmar la entrega.",
  only_tenant_adds_annexes: "Solo la persona inquilina puede agregar anexos.",
  not_deposited: "Primero debe completarse el depósito.",
  inventory_empty: "Agregue al menos un elemento al inventario antes de registrar la entrega.",
  inventory_closed: "El inventario ya quedó cerrado.",
  item_not_found: "Ese elemento ya no está en el inventario.",
  photo_missing: "Seleccione una foto para continuar.",
  photo_type_not_supported: "Use una foto en JPEG, PNG, WebP o HEIC.",
  photo_too_large: "La foto es demasiado pesada. Use una más liviana.",
  photo_already_added: "Esa foto ya forma parte del inventario.",
  invalid_space: "Indique el espacio del elemento.",
  outside_review_period: "El plazo para revisar la entrega ya venció.",
  not_in_review: "Esta entrega todavía no está en revisión.",
  claim_open: "Hay un reclamo de entrega abierto. No se puede confirmar todavía.",
  claim_already_open: "Ya hay un reclamo de entrega abierto.",
  invalid_claim: "Escriba una descripción y adjunte de 1 a 5 fotos.",
  files_too_large: "Las fotos son demasiado pesadas. Use archivos más livianos.",
  already_submitted: "Esta firma ya se envió.",
  transaction_expired: "La firma venció. Inténtelo de nuevo.",
  missing_cavos_app_id: "Falta la configuración de acceso por correo. Avise al equipo de Fidu.",
  cavos_wallet_unavailable: "No se pudo abrir su cuenta vinculada. Inténtelo de nuevo.",
};

export function entryErrorMessage(code: string): string {
  return MESSAGES[code] ?? "No se pudo completar la acción. Inténtelo de nuevo.";
}
