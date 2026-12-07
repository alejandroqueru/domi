# app — la aplicación (frontend)

Next.js + TypeScript + Tailwind. Interfaz en español de Costa Rica, con trato de "usted" y sin lenguaje cripto.

| Carpeta | Qué va aquí |
|---|---|
| `src/app/` | Pantallas con sesión: alquileres, revisión de entrada, pagos, reclamos, historial y panel de mediación de la plataforma. |
| `src/components/` | Componentes de interfaz. |
| `src/lib/wallets/` | Cavos (usuarios web2) y Freighter (Stellar Wallets Kit). **Toda firma del usuario ocurre aquí, en el navegador.** |
| `tests/e2e/` | Flujos completos en el navegador. |

**Antes de conectar pantallas lea [docs/frontend.md](../../docs/frontend.md)**: rewrite `/api`, cliente tipado `@domi/backend/client`, inicio de sesión y firma de transacciones.

Habla con el `backend` por HTTP: el backend arma las transacciones (XDR), la app las hace firmar al usuario y se las devuelve al backend para enviarlas. Usa `packages/domain` para validar en pantalla con las mismas reglas que el backend.
