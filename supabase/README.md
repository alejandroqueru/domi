# supabase

| Carpeta | Qué va aquí |
|---|---|
| `migrations/` | Migraciones en SQL. Las tablas las genera Drizzle desde `apps/backend/src/db/schema.ts` (`npm run db:generate -w @domi/backend`); los triggers y los buckets de Storage van en migraciones SQL escritas a mano. `meta/` es el registro interno de Drizzle. |

Los archivos (fotos, comprobantes, facturas) van en Storage con su SHA-256 y la fecha del servidor. Los datos personales nunca salen de Supabase.

## Local y nube

- Local: `npx supabase start` (necesita Docker) y `npx supabase db reset` para aplicar todas las migraciones desde cero.
- Nube: el proyecto "Domi Hackathon" está conectado al repositorio de GitHub; Supabase aplica las migraciones de esta carpeta cuando llegan a la rama de producción. Por eso se prueban primero en local.
