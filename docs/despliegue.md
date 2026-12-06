# Despliegue

## Supabase (nube) — creado

| Dato | Valor |
|---|---|
| Proyecto | `TechEnglish` (organización Elder, plan gratis) |
| Ref | `kwufmbegcihphcqmrktb` |
| Región | `us-east-1` |
| URL | `https://kwufmbegcihphcqmrktb.supabase.co` |

Estado: tablas creadas con la migración `20261205055914_init` (registrada en `_prisma_migrations`),
RLS activo en todas las tablas sin políticas (solo el servidor accede vía Prisma).

Pendiente al desplegar en Netlify:
- Copiar la contraseña de la base de datos (Dashboard → Project Settings → Database → *Reset database password* si no la guardaste).
- `DATABASE_URL`: pooler en modo transacción (puerto 6543) + `?pgbouncer=true`.
- `DIRECT_URL`: pooler en modo sesión (puerto 5432), para `prisma migrate deploy`.
- Authentication → URL Configuration: Site URL = URL de Netlify; Redirect URLs += `https://<sitio>.netlify.app/auth/callback`.

## Netlify — pendiente (al terminar las etapas)

Variables de entorno: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `DATABASE_URL`,
`DIRECT_URL`, `ANTHROPIC_API_KEY` (solo en Netlify, nunca en el repo).
App Android: `CAP_SERVER_URL=https://<sitio>.netlify.app npm run cap:sync`.
