import { describe, expect, test } from "vitest";
import { invitationErrorMessage, invitationUnavailableCopy } from "@/lib/invitations/messages";

describe("invitationErrorMessage", () => {
  test("translates host_cannot_accept", () => {
    expect(invitationErrorMessage("host_cannot_accept")).toBe(
      "No puede aceptar la invitación de su propia vivienda.",
    );
  });

  test("falls back for an unknown code", () => {
    expect(invitationErrorMessage("something_new")).toBe(
      "No se pudo completar la acción. Inténtelo de nuevo.",
    );
  });
});

describe("invitationUnavailableCopy", () => {
  test("describes an expired invitation", () => {
    expect(invitationUnavailableCopy("expired")).toEqual({
      badge: "ENLACE VENCIDO",
      title: "Esta invitación venció",
      body: "Pídale a la persona propietaria que le envíe una nueva invitación.",
      actionLabel: "Ir al inicio",
      actionHref: "/hub",
    });
  });

  test("describes a used invitation", () => {
    expect(invitationUnavailableCopy("used")).toEqual({
      badge: "ENLACE USADO",
      title: "Esta invitación ya se usó",
      body: "Este enlace solo se puede usar una vez. Si usted ya aceptó, puede consultar su alquiler en Fidu.",
      actionLabel: "Iniciar sesión",
      actionHref: "/iniciar-sesion",
    });
  });

  test("describes a revoked invitation", () => {
    expect(invitationUnavailableCopy("revoked")).toEqual({
      badge: "ENLACE CANCELADO",
      title: "Esta invitación fue cancelada",
      body: "La persona propietaria desactivó el enlace. Pídale una nueva invitación si todavía desea alquilar la propiedad.",
      actionLabel: "Ir al inicio",
      actionHref: "/hub",
    });
  });

  test("describes a missing invitation", () => {
    expect(invitationUnavailableCopy("invitation_not_found")).toEqual({
      badge: "ENLACE NO ENCONTRADO",
      title: "No encontramos esta invitación",
      body: "Revise el enlace o pídale a la persona propietaria que le envíe uno nuevo.",
      actionLabel: "Ir al inicio",
      actionHref: "/hub",
    });
  });
});
