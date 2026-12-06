# contracts — contratos propios (Rust, Soroban)

| Carpeta | Contrato |
|---|---|
| `lease/` | **Domi Lease**: acuerdo del alquiler, pago de renta, confirmación de pagos externos, decisiones de la plataforma, registro de evidencia, multa por atraso e historial. No toca el depósito (eso es de Trustless Work). |

Opcional, solo si Trustless Work acepta un contrato como `disputeResolver`: un guardián del reparto (ver docs/arquitectura.md, sección 5).

Reglas: pruebas completas, control de autorización en cada función y nada de datos personales en la cadena (solo montos, fechas, estados y hashes).

Después de cada cambio, regenerar el cliente TypeScript en `packages/lease-client`.
