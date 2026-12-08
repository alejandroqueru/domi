import type { InvitationUnavailableReason } from "@/lib/invitations/types";

const ERROR_MESSAGES: Record<string, string> = {
  unauthorized: "Su sesión venció. Inicie sesión de nuevo.",
  host_cannot_accept: "No puede aceptar la invitación de su propia vivienda.",
  lease_has_tenant: "Este alquiler ya tiene inquilino.",
  invitation_not_found: "No encontramos esta invitación.",
  expired: "Esta invitación venció.",
  used: "Esta invitación ya se usó.",
  revoked: "Esta invitación fue cancelada.",
  no_open_invitation: "No hay una invitación activa para anular.",
  lease_not_found: "No encontramos ese alquiler.",
};

export type InvitationUnavailableCopy = {
  badge: string;
  title: string;
  body: string;
  actionLabel: string;
  actionHref: string;
};

const UNAVAILABLE: Record<InvitationUnavailableReason, InvitationUnavailableCopy> = {
  expired: {
    badge: "ENLACE VENCIDO",
    title: "Esta invitación venció",
    body: "Pídale a la persona propietaria que le envíe una nueva invitación.",
    actionLabel: "Ir al inicio",
    actionHref: "/hub",
  },
  used: {
    badge: "ENLACE USADO",
    title: "Esta invitación ya se usó",
    body: "Este enlace solo se puede usar una vez. Si usted ya aceptó, puede consultar su alquiler en Fidu.",
    actionLabel: "Iniciar sesión",
    actionHref: "/iniciar-sesion",
  },
  revoked: {
    badge: "ENLACE CANCELADO",
    title: "Esta invitación fue cancelada",
    body: "La persona propietaria desactivó el enlace. Pídale una nueva invitación si todavía desea alquilar la propiedad.",
    actionLabel: "Ir al inicio",
    actionHref: "/hub",
  },
  lease_has_tenant: {
    badge: "ENLACE USADO",
    title: "Esta invitación ya se usó",
    body: "Este enlace solo se puede usar una vez. Si usted ya aceptó, puede consultar su alquiler en Fidu.",
    actionLabel: "Iniciar sesión",
    actionHref: "/iniciar-sesion",
  },
  invitation_not_found: {
    badge: "ENLACE NO ENCONTRADO",
    title: "No encontramos esta invitación",
    body: "Revise el enlace o pídale a la persona propietaria que le envíe uno nuevo.",
    actionLabel: "Ir al inicio",
    actionHref: "/hub",
  },
};

export function invitationErrorMessage(code: string): string {
  return ERROR_MESSAGES[code] ?? "No se pudo completar la acción. Inténtelo de nuevo.";
}

export function invitationUnavailableCopy(
  reason: InvitationUnavailableReason,
): InvitationUnavailableCopy {
  return UNAVAILABLE[reason];
}

export function toUnavailableReason(code: string): InvitationUnavailableReason {
  if (
    code === "expired" ||
    code === "used" ||
    code === "revoked" ||
    code === "lease_has_tenant" ||
    code === "invitation_not_found"
  ) {
    return code;
  }

  return "invitation_not_found";
}
