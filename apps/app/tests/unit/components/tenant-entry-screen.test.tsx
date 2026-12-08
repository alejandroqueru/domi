import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { TenantEntryScreen } from "@/components/entry/tenant-entry-screen";
import type { EntryLease, InventoryItemView } from "@/lib/entry/entry-types";

const lease: EntryLease = {
  id: "lease-1",
  role: "tenant",
  status: "en_revision_entrada",
  currency: "USDC",
  rentAmount: 18_500_000_000,
  depositAmount: 18_500_000_000,
  paymentDay: 1,
  startDate: "2027-02-01",
  endDate: "2030-01-31",
  reviewPeriodDays: 3,
  chainAgreedAt: "2026-12-03T00:00:00.000Z",
  property: {
    id: "prop-1",
    name: "Casa Los Laureles",
    province: "San José",
    canton: "Escazú",
    district: "San Rafael",
    addressLine: null,
    photos: [],
  },
};

const items: InventoryItemView[] = [
  {
    id: "item-1",
    space: "Sala",
    note: "Buen estado",
    sha256: "a".repeat(64),
    uploadedAt: "2027-02-01T16:00:00.000Z",
    url: "https://example.com/sala.jpg",
  },
];

const handlers = {
  onConfirm: async () => undefined,
  onOpenClaim: () => undefined,
  onCancelClaim: () => undefined,
  onSubmitClaim: async () => undefined,
  onOpenAnnex: () => undefined,
  onCancelAnnex: () => undefined,
  onSubmitAnnex: async () => undefined,
};

describe("TenantEntryScreen", () => {
  test("lets the tenant confirm or open a claim", () => {
    render(
      <TenantEntryScreen
        lease={lease}
        phase="tenant_review"
        items={items}
        annexes={[]}
        reviewDeadline="2027-02-04T16:00:00.000Z"
        claim={null}
        busy={false}
        error={null}
        addingAnnex={false}
        {...handlers}
      />,
    );

    expect(screen.getByRole("heading", { name: "Revise la entrega" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Confirmar entrega/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Presentar un reclamo/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Agregar anexo/ })).toBeInTheDocument();
    expect(screen.getAllByText("Sala").length).toBeGreaterThan(0);
  });

  test("shows the sent claim summary", () => {
    render(
      <TenantEntryScreen
        lease={lease}
        phase="tenant_claim_sent"
        items={items}
        annexes={[]}
        reviewDeadline="2027-02-04T16:00:00.000Z"
        claim={{
          id: "claim-1",
          description: "La puerta se traba",
          status: "abierto",
          evidence: [{ url: "https://example.com/a.jpg", sha256: "b".repeat(64) }],
          openedAt: "2027-02-02T12:00:00.000Z",
        }}
        busy={false}
        error={null}
        addingAnnex={false}
        {...handlers}
      />,
    );

    expect(screen.getByText("Reclamo enviado")).toBeInTheDocument();
    expect(screen.getByText(/ENT-CLAIM-1/)).toBeInTheDocument();
  });
});
