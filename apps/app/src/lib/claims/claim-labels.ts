export function claimTypeLabel(type: string): string {
  if (type === "arreglo") {
    return "Arreglo";
  }

  if (type === "multa_atraso") {
    return "Multa por atraso";
  }

  if (type === "entrega") {
    return "Entrega";
  }

  if (type === "reporte") {
    return "Reporte";
  }

  return type;
}

export function claimStatusLabel(status: string): string {
  if (status === "abierto") {
    return "Abierto";
  }

  if (status === "aceptado") {
    return "Aceptado";
  }

  if (status === "disputado" || status === "en_mediacion") {
    return "En mediación";
  }

  if (status === "descuento_deposito") {
    return "Descuento del depósito";
  }

  if (status === "pendiente_pago" || status === "pagado_pendiente_confirmacion") {
    return "Pago en revisión";
  }

  if (status === "resuelto") {
    return "Resuelto";
  }

  return status;
}
