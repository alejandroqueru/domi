# supabase

| Carpeta | Qué va aquí |
|---|---|
| `migrations/` | Esquema de la base de datos (tablas, RLS por rol, buckets de Storage). El modelo está en docs/contexto.md, sección 6. |

Los archivos (fotos, comprobantes, facturas) van en Storage con su SHA-256 y la fecha del servidor. Los datos personales nunca salen de Supabase.
