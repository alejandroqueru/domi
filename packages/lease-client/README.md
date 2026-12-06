# @domi/lease-client

Cliente TypeScript de Domi Lease, generado con `stellar contract bindings typescript`. No se edita a mano.

- Regenerarlo después de cambiar una función pública del contrato: `npm run lease:client -w @domi/scripts` (usa `NEXT_PUBLIC_LEASE_CONTRACT_ID`).
- Desplegar una versión nueva del contrato y regenerarlo: `npm run lease:deploy -w @domi/scripts`.
- Se compila a `dist/` al instalar (`npm install`) o con `npm run build -w @domi/lease-client`.
