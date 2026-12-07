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
- `DATABASE_URL`: pooler en modo transacción (puerto 6543), sin parámetros extra (Prisma usa el driver `pg`).
- `DIRECT_URL`: pooler en modo sesión (puerto 5432), para `prisma migrate deploy`.
- Authentication → URL Configuration: Site URL = URL de Netlify; Redirect URLs += `https://<sitio>.netlify.app/auth/callback`.

## Netlify

`netlify.toml` ya trae la configuración de build y las variables públicas de Supabase.
En el panel de Netlify solo van los secretos: `DATABASE_URL` y `GEMINI_API_KEY` (gratis, de
https://aistudio.google.com/apikey). Respaldo gratuito (opcional, recomendado): `GROQ_API_KEY` (https://console.groq.com/keys) y
`CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN` (token con permiso «Workers AI»). Si Gemini está
saturado o sin cupo, la app pasa sola a Groq y luego a Cloudflare. `/api/salud?ia=todos` prueba cada una.
Opcional: `ANTHROPIC_API_KEY` si prefieres Claude (de pago; solo se usa con `AI_PROVIDER=anthropic`). `DIRECT_URL` no hace falta en Netlify: las migraciones
ya están aplicadas en la nube. Cada push a `main` se publica solo.
Sitio en producción: https://techenglissh.netlify.app (diagnóstico: `/api/salud`).
App Android: apunta a esa URL por defecto; basta `npm run cap:sync`.
