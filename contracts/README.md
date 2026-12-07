# contracts — contratos propios (Rust, Soroban)

| Carpeta | Contrato |
|---|---|
| `lease/` | **Domi Lease**: acuerdo del alquiler, pago de renta, confirmación de pagos externos, decisiones de la plataforma, registro de evidencia, multa por atraso, destino del depósito e historial. No toca el depósito (eso es de Trustless Work). |

El guardián del reparto se descartó: Trustless Work solo acepta direcciones `G…` como `disputeResolver` (ver docs/arquitectura.md, sección 10).

## Domi Lease

Desplegado en testnet: `CAH77P4RZLVEWLKJHZMWUAEKHXOURIXBIUOLLKILYFDIJP6YOFXQHRWY` (plataforma = llave de mediación, operador = llave del worker, monedas = USDC y XLM de testnet).

| Función | Firma | Qué hace |
|---|---|---|
| `propose_lease(lease_id, terms)` | Anfitrión | Guarda el resumen de las reglas: partes, moneda, renta, depósito, día de pago, meses, plazos, multa pactada y hash de las reglas. |
| `accept_lease(lease_id, rules_hash)` | Inquilino | Acepta solo si el hash coincide con el propuesto. Desde aquí el acuerdo queda firmado por los dos. |
| `pay_rent(lease_id, month)` | Inquilino | Envía la renta en la moneda del alquiler (USDC o XLM) directo al anfitrión y registra si fue a tiempo y la multa que corresponde. |
| `confirm_external_payment(lease_id, month, paid_at, receipt_hash)` | Anfitrión | Registra un pago por SINPE o transferencia con el hash del comprobante. |
| `record_payment_decision(lease_id, month, paid_at, receipt_hash, reason_hash)` | Plataforma | Registra un pago externo que el anfitrión no confirmó, con el hash del motivo. |
| `record_claim_decision(lease_id, claim_id, reason_hash)` | Plataforma | Registra la decisión sobre un reclamo. No se puede cambiar. |
| `record_evidence(lease_id, by, kind, hash)` | Anfitrión o inquilino | Guarda el hash del inventario de entrada, de salida o de un reclamo. |
| `record_deposit_outcome(lease_id, escrow, to_tenant, to_landlord)` | Operador (worker) | Registra una sola vez a dónde fue el depósito al liberarse, con la dirección del escrow para verificarlo. La suma no puede pasar del depósito. |
| `late_fee(lease_id, month)` | Lectura | Multa pactada de un mes pagado tarde o vencido. |
| `lease`, `payment`, `evidence`, `claim_decision`, `deposit_outcome` | Lectura | Historial: el registro del alquiler trae cuántos meses se pagaron, cuántos a tiempo y por qué vía. |

- El acuerdo se firma en dos pasos (propone el anfitrión, acepta el inquilino) para que cada parte firme su propia transacción, también desde Cavos.
- Los meses van como `AAAAMM`. Un pago es a tiempo si llega antes de que terminen los días de gracia después del día de pago (si el mes es más corto, el día de pago es el último del mes).
- Pruebas: `cargo test --manifest-path contracts/Cargo.toml`. En testnet: `npm run testnet:lease -w @domi/scripts`.
- Desplegar otra versión: `npm run lease:deploy -w @domi/scripts` (compila, despliega y regenera `packages/lease-client`).

Reglas: pruebas completas, control de autorización en cada función y nada de datos personales en la cadena (solo montos, fechas, estados y hashes).

Después de cada cambio, regenerar el cliente TypeScript en `packages/lease-client`.
