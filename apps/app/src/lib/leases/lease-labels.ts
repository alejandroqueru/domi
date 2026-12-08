type LeaseStatusLabelOptions = {
  awaitingTenantSignature?: boolean;
};

export function leaseStatusLabel(
  status: string,
  options: LeaseStatusLabelOptions = {},
): string {
  if (options.awaitingTenantSignature) {
    return "Pendiente de firma";
  }

  if (status === "aceptado") {
    return "Aceptado";
  }

  if (status === "activo") {
    return "Activo";
  }

  if (status === "invitado") {
    return "Invitado";
  }

  if (status === "depositado") {
    return "Depósito listo";
  }

  if (status === "en_revision_entrada") {
    return "En revisión de ingreso";
  }

  if (status === "finalizado") {
    return "Finalizado";
  }

  if (status === "cancelado") {
    return "Cancelado";
  }

  if (status === "liberado") {
    return "Liberado";
  }

  if (status === "en_reclamo") {
    return "En reclamo";
  }

  return status;
}
