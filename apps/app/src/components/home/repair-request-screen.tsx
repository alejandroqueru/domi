"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/shell/app-shell";
import type { DemoLeaseHome } from "@/lib/demo/lease";

export type RepairRequestDraft = {
  title: string;
  description: string;
  amountDollars: number;
};

type RepairRequestScreenProps = {
  lease: DemoLeaseHome;
  onSubmit: (draft: RepairRequestDraft) => void;
};

export function RepairRequestScreen({ lease, onSubmit }: RepairRequestScreenProps) {
  const [title, setTitle] = useState("Fuga en el baño");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("180");
  const amountDollars = Number(amount);
  const canSubmit = description.trim().length > 0 && Number.isFinite(amountDollars) && amountDollars >= 0;

  return (
    <AppShell active="home">
      <div className="flex max-w-3xl flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            HOGAR / REPORTE DE ARREGLO
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Reportar un arreglo
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            {lease.property.name} · adjunte evidencia cuando conectemos archivos
          </p>
        </header>

        <form
          className="animate-rise-delayed flex flex-col gap-4 rounded-[24px] border border-line bg-white p-6"
          onSubmit={(event) => {
            event.preventDefault();

            if (!canSubmit) {
              return;
            }

            onSubmit({
              title: title.trim() || "Arreglo reportado",
              description: description.trim(),
              amountDollars,
            });
          }}
        >
          <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-forest">
            Título
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="input input-bordered h-11 rounded-xl border border-line bg-white font-normal"
            />
          </label>

          <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-forest">
            Descripción del arreglo
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={5}
              className="textarea textarea-bordered rounded-xl border border-line bg-white font-normal leading-6"
              placeholder="Describa el daño, cuándo lo notó y si afecta el uso de la vivienda."
            />
          </label>

          <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-forest">
            Monto estimado (dólares digitales)
            <input
              type="number"
              min={0}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="input input-bordered h-11 rounded-xl border border-line bg-white font-normal"
            />
          </label>

          <div className="rounded-2xl bg-[#e3f3e9] p-4 font-sans text-sm text-muted">
            Domi revisará la evidencia frente al inventario de entrada. El depósito no se reduce
            hasta el cierre o un acuerdo.
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={!canSubmit}
              className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white enabled:hover:bg-signature disabled:bg-line disabled:text-muted"
            >
              Enviar reporte
            </button>
            <Link
              href="/mi-hogar"
              className="btn h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest"
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
