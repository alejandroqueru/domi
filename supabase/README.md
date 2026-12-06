# supabase

| Carpeta | Qué va aquí |
|---|---|
| `migrations/` | Migraciones en SQL: las tablas las genera Drizzle desde `apps/backend/src/db`; las políticas RLS y los buckets de Storage se agregan como migraciones SQL. El modelo está en docs/contexto.md, sección 6. |

Los archivos (fotos, comprobantes, facturas) van en Storage con su SHA-256 y la fecha del servidor. Los datos personales nunca salen de Supabase.
