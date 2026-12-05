# TechEnglish Coach — Diseño

## Intención
App personal para pasar de inglés A2 a B2 en 6 meses, enfocada en soporte técnico de TI bilingüe.
Usuario: hispanohablante, ingeniero de sistemas, estudia 4–8 h/día. Interfaz y explicaciones en
español; práctica siempre en inglés, al nivel actual y subiendo gradualmente.

## Objetivos
- Ocho módulos: conversación hablada, escucha, escritura, lectura, vocabulario (SM-2),
  pronunciación, simulacro de entrevista y examen semanal de 30 min.
- Plan diario (mañana 4 h + tarde 4 h) según nivel y errores frecuentes.
- Panel: minutos, racha, palabras aprendidas, errores por categoría, nivel estimado (A2/B1/B2).
- Progreso persistido por usuario.
- **Coach estricto ("regaño")**: cuando pronuncia o escribe mal, la app lo regaña (en español,
  severidad configurable SUAVE / FIRME / DURO, por defecto DURO) y **no avanza hasta que lo
  haga bien** (reintento obligatorio con límite configurable antes de mostrar la respuesta).
  El regaño es duro con el error, nunca con la persona (sin insultos ni lenguaje discriminatorio).

## No-objetivos
- Certificación CEFR oficial (el nivel es una estimación).
- Evaluación fonética por fonema en la v1 (solo comparación por palabras).

## Restricciones
- Next.js App Router (v16: `proxy.ts` en lugar de middleware), TypeScript, Supabase (Postgres + Auth),
  Prisma 7 con `@prisma/adapter-pg`.
- `ANTHROPIC_API_KEY` solo en el servidor; llamadas a Claude solo desde rutas de servidor.
- Móvil primero, accesible (teclado, contraste AA, subtítulos para todo audio).
- Pruebas automáticas para SM-2, corrección y cálculo de progreso.
- Despliegue en Cloudflare Workers vía `@opennextjs/cloudflare` + Hyperdrive.

## Enfoques considerados
1. **Elegido:** Next.js full-stack + Supabase Auth + Prisma; lógica pura en `src/lib` con pruebas.
2. Supabase client directo (RLS) sin Prisma — descartado: el usuario pidió Prisma.
3. Backend separado (API aparte) — descartado: complejidad innecesaria para un usuario.

## Limitaciones del navegador y alternativas
- `SpeechRecognition`: solo fiable en Chrome/Edge (escritorio y Android). Alternativa: grabar con
  MediaRecorder y transcribir en servidor con proveedor STT configurable; si no hay, escribir.
- Pronunciación: el navegador da palabras, no fonemas → marcamos palabras reconocidas distinto.

## Datos (Prisma)
Profile (id = auth.users.id, nivel, severidad, intentos máx.), StudySession, Card, Review,
Attempt, ErrorLog (categoría), Exam, DailyPlan.

## Etapas
1 Base + auth · 2 Conversación · 3 Vocabulario · 4 Escucha · 5 Escritura · 6 Lectura ·
7 Pronunciación · 8 Entrevista · 9 Examen + plan + panel · 10 README/despliegue.

## Decisiones del implementador (mías)
- Severidad por defecto DURO y 3 intentos antes de revelar la respuesta correcta.
- Modelos: uno rápido para corrección, uno más capaz para conversación/generación (configurables por env).
