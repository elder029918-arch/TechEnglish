# Etapa 1: Base del proyecto y autenticación — Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** Proyecto ejecutable con login Supabase, esquema Prisma completo, panel base con minutos y racha, y ajustes del coach estricto.
**Architecture:** Next.js 16 App Router; `src/proxy.ts` refresca sesión y redirige a `/login`; `src/lib/supabase/{server,client}.ts`; `src/lib/db.ts` (Prisma + adapter-pg); lógica pura en `src/lib/progress` y `src/lib/coach`.
**Tech Stack:** Next 16, React 19, Tailwind 4, Supabase SSR, Prisma 7, Vitest, Playwright.
**Spec:** `docs/superpowers/specs/2026-12-05-techenglish-coach-design.md`

## Global Constraints
- UI en español; `lang="es"` en `<html>`; contenido de práctica marcado `lang="en"`.
- Nunca importar `ANTHROPIC_API_KEY` ni `src/lib/db.ts` desde componentes cliente (`server-only`).
- Contraste AA, foco visible, enlace "saltar al contenido".

## Review Focus
- Usuario recién registrado sin fila Profile → se crea al vuelo (`ensureProfile`), no rompe el panel.
- Zona horaria: la racha se calcula por día local (America/Bogota por defecto, configurable en Profile).
- Días sin estudio intermedios rompen la racha; estudiar hoy o ayer la mantiene.
- Rutas protegidas sin sesión → redirigen a `/login?next=...`.
- Severidad inválida enviada al formulario de ajustes → rechazada por zod.

### Task 1: Lógica de progreso (`src/lib/progress/streak.ts`, `minutes.ts`)
- `localDayKey(date: Date, timeZone: string): string` → `YYYY-MM-DD`.
- `computeStreak(dayKeys: string[], todayKey: string): number`.
- `minutesByDay(sessions: {startedAt: Date; minutes: number}[], timeZone: string): Record<string, number>`.
- Pruebas: racha 0 sin días; 3 días consecutivos hasta hoy = 3; hasta ayer = 3; hueco rompe; duplicados no cuentan doble; cruce de medianoche en zona horaria.

### Task 2: Persona del coach (`src/lib/coach/persona.ts`)
- `type Severity = 'SUAVE'|'FIRME'|'DURO'`; `scoldingInstructions(sev): string` (instrucciones para el system prompt, en español);
  `shouldRevealAnswer(attempts: number, maxAttempts: number): boolean`; `fallbackScold(sev, errorCount): string` (mensaje local si la IA falla).
- Pruebas: cada severidad devuelve texto distinto; revelar solo cuando attempts >= max; DURO contiene la regla de "repetir hasta hacerlo bien"; sin insultos (lista negra).

### Task 3: Esquema Prisma + cliente DB + ensureProfile
- `prisma/schema.prisma`, `prisma.config.ts`, migración inicial; `src/lib/db.ts`; `src/lib/profile.ts` `ensureProfile(userId, email)`.

### Task 4: Auth Supabase + proxy + páginas
- `/login` (correo + contraseña, registro e inicio), `/auth/callback`, acción cerrar sesión, `src/proxy.ts`.
- Layout con navegación de módulos accesible y responsiva; `/` panel (minutos hoy/semana, racha, nivel); `/ajustes` (severidad, intentos, zona horaria, nivel).
- E2E Playwright: registro → panel → cambiar severidad → cerrar sesión → ruta protegida redirige.
