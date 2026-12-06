# packages — código compartido

| Carpeta | Qué va aquí | Quién lo usa |
|---|---|---|
| `domain/` | Reglas del negocio como código puro: descuentos ≤ depósito, plazos, estados del alquiler y de cada mes, cálculo de multas, quién puede mover el depósito. **Sin dependencias de Trustless Work, Supabase ni Stellar.** Sus pruebas están en `domain/tests` (descuentos, liberación tras el plazo, multas solo pactadas, daños ya anotados, reclamo de `entrega`). | `backend` (manda) y `app` (valida en pantalla) |
| `lease-client/` | Cliente TypeScript de Domi Lease, **generado** con Stellar CLI (`stellar contract bindings typescript`). No se edita a mano: se regenera cada vez que cambia el contrato. | `backend` y `app` |
