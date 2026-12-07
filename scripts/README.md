# scripts

| Carpeta | Qué va aquí |
|---|---|
| `testnet/` | Recorrido de Domi Lease en testnet (`npm run testnet:lease`) y pruebas en testnet antes de construir encima (docs/arquitectura.md, sección 10): multifirma como `disputeResolver`, roles del `admin`, `signXdr` de Cavos, patrocinio de trustline, `invokeContract`, contrato como `disputeResolver`. |
| `deploy/` | Desplegar Domi Lease en testnet (`npm run lease:deploy`), regenerar su cliente (`npm run lease:client`) y llenar las llaves de la plataforma en `.env.local` (`npm run platform:accounts`: reutiliza worker, admin y mediación de las cuentas de prueba y crea la patrocinadora y la treasury; solo escribe variables vacías y no imprime secretos). |
| `seed/` | Datos de prueba con datos ticos (`npm run seed:demo`). |
