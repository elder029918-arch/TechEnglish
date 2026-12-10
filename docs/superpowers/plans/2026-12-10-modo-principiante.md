# Modo principiante: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Un camino de lecciones desde cero (10 unidades hasta el inicio de A2) dentro de la app, con una pregunta inicial de edad y nivel, y tono amable para chicos de 10 a 16 años.

**Architecture:**
- Contenido escrito de antemano y validado con zod en `src/lib/beginner/curriculum/`.
- Lógica pura y probada en `src/lib/beginner/*.ts`.
- Páginas `/bienvenida`, `/principiante` y `/principiante/[leccion]`, más dos APIs: `/api/bienvenida` y `/api/principiante/leccion`.
- El progreso se guarda en una tabla nueva, `LessonProgress`. El XP y la racha se reutilizan con `Attempt` (module `LESSON`) y `StudySession`.

**Tech Stack:** Next.js 16.5 (cacheComponents), React 19.3, Prisma 7, zod 4, Tailwind 4 (diseño «La libreta del DT»), Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-10-modo-principiante-design.md`. **Léelo entero antes de empezar.** El plan argumenta desde él, y los valores exactos (unidades, temas, umbrales, textos de las opciones) están ahí.

## Global Constraints

- Lee `AGENTS.md`. Next 16: páginas con datos = `<Suspense>` + `async XContent`; el middleware es `src/proxy.ts`.
- Reglas de lint de React: `react-hooks/set-state-in-effect` (diferir con `setTimeout`) y `react-hooks/refs` (no leer refs en el render). Nada de `Math.random` ni de la hora en el render (hidratación).
- La interfaz va en español y la práctica en inglés de EE. UU. Sin MAYÚSCULAS espaciadas como etiquetas y sin flechas en los botones.
- Diseño: usa las clases de `src/app/globals.css` (`sheet`, `ruled`, `btn-primary`, `btn-secondary`, `hand`, `display-title`, `note-ok`, `note-bad`, `highlighter`, `bar-track`, `bar-fill`, `tag`) y `RedPenText` de `src/components/coach/RedPen.tsx`. Debe verse bien en celular, en escritorio y en modo oscuro.
- Accesibilidad: AA, foco visible, objetivos de ≥ 44 px, `prefers-reduced-motion`, y todos los ejercicios usables con teclado (fichas y parejas son `<button>`).
- Sin dependencias npm nuevas. Sin tocar `.env*`. Sin claves.
- **No** apliques migraciones en la nube y **no** hagas `git push`. Crea la migración, aplícala en local y haz commits en la rama `desarrollo`. El agente principal aplica la nube y publica.
- No cambies el comportamiento de los adultos que ya están colocados (`placedAt` existente), salvo lo que el spec dice explícitamente.
- Edad: **joven = 16 años o menos**. Umbral de la prueba de unidad: **≥ 70 % a la primera**. Estrellas: **3 con 0–1 errores, 2 con 2–3, 1 con más**. Valores de `/bienvenida`: joven → SUAVE, GENERAL y 30 min; adulto «desde cero» → FIRME y 60 min (enfoque sin cambio).
- Antes de cada commit: `npx tsc --noEmit && npm run lint && npm test` en verde.

## Review Focus

1. **Repetir una lección ya hecha:** no baja las estrellas guardadas, no duplica Tarjetas y vuelve a dar XP según los aciertos (como cualquier práctica). La prueba está en la Task 6.
2. **Abrir por URL una lección bloqueada:** la página redirige a `/principiante` y el API responde 403 sin guardar nada. Las pruebas están en las Tasks 6 y 7.
3. **Sin reconocimiento de voz:** los ejercicios `speak` no aparecen y la lección se puede terminar. Si una lección solo tuviera `speak`, sigue teniendo ejercicios. La prueba está en la Task 4 (`playableExercises`).
4. **Respuestas escritas o armadas:** `order_words` acepta las variantes y no le importan las mayúsculas ni la puntuación final; `listen_type` ignora mayúsculas y espacios de más, pero no acepta otra palabra. La prueba está en la Task 4 (`checkAnswer`).
5. **Recargar a mitad de lección:** se retoma en el mismo punto, con la cola de ejercicios fallados intacta. Un error en la prueba de unidad no vuelve a la cola. La prueba está en la Task 4 (`advanceQueue`).

---

### Task 1: Datos (Prisma)

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/<timestamp>_modo_principiante/migration.sql` (con `npx prisma migrate dev --create-only --name modo_principiante`)
- Modify: los lugares que tsc marque por el nuevo valor `LESSON` de `Module` (por ejemplo, mapas `Record<Module, …>` de etiquetas en `src/app/(app)/progreso/page.tsx` y `src/lib/dashboard.ts`; la etiqueta es «Camino principiante»)

**Interfaces:**
- Produces:
  - En `Profile`: `birthYear Int?`, `selfLevel SelfLevel?`, `onboardedAt DateTime?`, `pathStartUnit Int?`, `pathGraduatedAt DateTime?`.
  - `enum SelfLevel { CERO INTERMEDIO MEDIO AVANZADO }`.
  - `Module.LESSON`.
  - `model LessonProgress { id String @id @default(uuid()) @db.Uuid; userId String @db.Uuid; lessonId String; stars Int; bestPct Int; attempts Int @default(1); completedAt DateTime @default(now()); user Profile @relation(..., onDelete: Cascade); @@unique([userId, lessonId]) }`.
  - Relación `lessons LessonProgress[]` en `Profile`.

- [ ] **Step 1:** Edita el esquema como arriba. El SQL debe ser idempotente donde se pueda: `ALTER TYPE "Module" ADD VALUE IF NOT EXISTS 'LESSON'`, `CREATE TYPE` dentro de un bloque `DO` que lo compruebe, `ADD COLUMN IF NOT EXISTS` y `ALTER TABLE "LessonProgress" ENABLE ROW LEVEL SECURITY`, igual que las demás tablas. Revisa el SQL generado y ajústalo.
- [ ] **Step 2:** Si Supabase local no responde (`curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:55321/auth/v1/health` ≠ 200), reinícialo:
  `pkill dockerd; rm -f /var/run/docker/containerd/containerd.pid /var/run/docker.pid; (dockerd >/tmp/claude-0/s/499675605534/scratchpad/dockerd.log 2>&1 &); until docker info >/dev/null 2>&1; do sleep 1; done; npx supabase start -x studio,imgproxy,edge-runtime,logflare,vector,realtime,storage-api,supavisor,postgres-meta`
- [ ] **Step 3:** Ejecuta `npx prisma migrate dev` y luego `npx prisma generate`. Debe aplicarse sin errores.
- [ ] **Step 4:** `npx tsc --noEmit`: arregla cada `Record<Module, …>` que falle y luego verifica `npm test`.
- [ ] **Step 5:** Commit: `git add prisma src && git commit -m "Modo principiante: datos (edad, nivel declarado, camino y progreso de lecciones)"`.

### Task 2: Edad, valores iniciales y «en el camino» (lógica pura)

**Files:**
- Create: `src/lib/beginner/profile.ts`
- Test: `src/lib/beginner/profile.test.ts`

**Interfaces:**
- Produces:
  - `export const YOUTH_MAX_AGE = 16`
  - `export function birthYearFromAge(age: number, now: Date): number` (año actual − edad)
  - `export function ageFromBirthYear(birthYear: number, now: Date): number`
  - `export function isYouth(birthYear: number | null | undefined, now: Date): boolean` (null → false)
  - `export type Knowledge = "CERO" | "INTERMEDIO" | "MEDIO" | "AVANZADO"`
  - `export function onboardingPatch(age: number, knowledge: Knowledge, now: Date): { birthYear: number; selfLevel: Knowledge; onboardedAt: Date; severity?: Severity; focus?: "GENERAL"; dailyGoalMinutes?: number; placedAt?: Date; level?: "A1"; easyMode?: true; pathStartUnit?: 1 }`
  - `export function startUnitFromPlacement(level: Level, beginner: boolean): number | null` (beginner → 1; A1 → 4; otro → null)
  - `export function onPath(p: { pathStartUnit: number | null; pathGraduatedAt: Date | null; level: Level }): boolean`

- [ ] **Step 1: Pruebas que fallan** en `profile.test.ts`:

```ts
const now = new Date("2026-12-10T12:00:00Z");
it("16 es joven y 17 no", () => {
  expect(isYouth(birthYearFromAge(16, now), now)).toBe(true);
  expect(isYouth(birthYearFromAge(17, now), now)).toBe(false);
  expect(isYouth(null, now)).toBe(false);
});
it("joven desde cero: suave, general, 30 min y empieza en la unidad 1", () => {
  expect(onboardingPatch(12, "CERO", now)).toMatchObject({ birthYear: 2014, selfLevel: "CERO", severity: "SUAVE", focus: "GENERAL", dailyGoalMinutes: 30, level: "A1", easyMode: true, pathStartUnit: 1, placedAt: now });
});
it("joven intermedio: hace la prueba (sin placedAt ni camino)", () => {
  const p = onboardingPatch(14, "INTERMEDIO", now);
  expect(p).toMatchObject({ severity: "SUAVE", focus: "GENERAL", dailyGoalMinutes: 30 });
  expect(p.placedAt).toBeUndefined();
  expect(p.pathStartUnit).toBeUndefined();
});
it("adulto desde cero: firme, 60 min y sin tocar el enfoque", () => {
  const p = onboardingPatch(30, "CERO", now);
  expect(p).toMatchObject({ severity: "FIRME", dailyGoalMinutes: 60, pathStartUnit: 1 });
  expect(p.focus).toBeUndefined();
});
it("adulto avanzado: solo edad, nivel declarado y fecha", () => {
  expect(Object.keys(onboardingPatch(30, "AVANZADO", now)).sort()).toEqual(["birthYear", "onboardedAt", "selfLevel"]);
});
it("unidad de inicio según la evaluación", () => {
  expect(startUnitFromPlacement("A1", true)).toBe(1);
  expect(startUnitFromPlacement("A1", false)).toBe(4);
  expect(startUnitFromPlacement("A2", false)).toBeNull();
});
it("en el camino: con unidad, sin graduarse y por debajo de A2", () => {
  expect(onPath({ pathStartUnit: 1, pathGraduatedAt: null, level: "A1" })).toBe(true);
  expect(onPath({ pathStartUnit: 1, pathGraduatedAt: null, level: "A2" })).toBe(false);
  expect(onPath({ pathStartUnit: 1, pathGraduatedAt: now, level: "A1" })).toBe(false);
  expect(onPath({ pathStartUnit: null, pathGraduatedAt: null, level: "A1" })).toBe(false);
});
```

- [ ] **Step 2:** `npx vitest run src/lib/beginner/profile.test.ts`. Debe FALLAR (el módulo no existe).
- [ ] **Step 3:** Implementa `profile.ts` con las firmas de arriba.
- [ ] **Step 4:** La misma prueba debe PASAR.
- [ ] **Step 5:** Commit: `git commit -m "Modo principiante: edad, valores iniciales y camino"`.

### Task 3: Formato del currículo y unidades 1–5

**Files:**
- Create: `src/lib/beginner/curriculum/types.ts` (esquemas zod + tipos)
- Create: `src/lib/beginner/curriculum/unit01.ts` … `unit05.ts` (uno por unidad)
- Create: `src/lib/beginner/curriculum/index.ts`
- Test: `src/lib/beginner/curriculum/curriculum.test.ts`

**Interfaces:**
- Produces (en `types.ts`):
  - `LearnItem = { en: string; es: string; emoji: string }`
  - `LearnCard = { title: string; items: LearnItem[] /* 1–8 */; explanationEs?: string }`
  - Ejercicios: unión discriminada por `type`. Todos llevan `id: string` y `explainEs: string`.
    - `pick_picture { prompt: string /* palabra en inglés que se oye y se lee */; options: string[] /* emojis, 3–4 */; answer: number }`
    - `pick_word { prompt: string; promptLang: "es" | "en"; options: string[]; answer: number }`
    - `fill_blank { sentence: string /* con "___" */; options: string[]; answer: number }`
    - `order_words { tiles: string[]; answers: string[] /* frase(s) aceptadas */; translationEs: string }`
    - `match_pairs { pairs: [string, string][] /* exactamente 4 */ }`
    - `listen_type { audio: string; answer: string }` (solo unidades ≥ 4)
    - `speak { text: string }`
  - `Lesson = { id: string /* "u01-l1" … "u01-test" */; unit: number; index: number /* 1–4; 5 = prueba */; title: string; isTest: boolean; learn: LearnCard[] /* vacío en la prueba */; exercises: Exercise[] }`
  - `Unit = { number: number; title: string; topicEs: string; level: "Pre-A1" | "A1" | "A1+" | "A2"; lessons: Lesson[] /* 4 + prueba */ }`
- Produces (en `index.ts`):
  - `export const UNITS: Unit[]` (validadas con zod al cargar)
  - `export function lessonById(id: string): Lesson | undefined`
  - `export function allLessons(): Lesson[]` (en orden)
  - `export const FUNCTION_WORDS: ReadonlySet<string>`
  - `export function taughtWordsBefore(lessonId: string): Set<string>` (palabras de las tarjetas «Aprende» de las lecciones anteriores y de la propia, más `FUNCTION_WORDS`, en minúsculas y sin puntuación)

- [ ] **Step 1: Pruebas que fallan** en `curriculum.test.ts`, recorriendo `UNITS`:
  - `"los ids son únicos y siguen el formato uNN-lK / uNN-test"`
  - `"cada unidad tiene 4 lecciones y 1 prueba; las lecciones tienen 8–10 ejercicios y la prueba 10–12"`
  - `"las respuestas son válidas"`: `answer` dentro de `options`; en una misma pregunta, opciones únicas; `match_pairs` con 4 parejas y ambos lados únicos; las `answers` de `order_words` se arman exactamente con las `tiles`.
  - `"listen_type solo desde la unidad 4"`
  - `"no se usan palabras sin enseñar"`: cada palabra en inglés de los ejercicios (prompts en inglés, opciones en inglés, frases, `tiles`, `audio`, `speak.text` y el lado en inglés de las parejas) está en `taughtWordsBefore(lesson.id)`. Si falla, el mensaje debe decir lección y palabra.
  - `"la prueba de la unidad solo usa lo de su unidad y las anteriores"`
  - `"cada ejercicio tiene explainEs no vacío"`
- [ ] **Step 2:** `npx vitest run src/lib/beginner/curriculum` debe FALLAR.
- [ ] **Step 3:** Implementa `types.ts` e `index.ts`. Escribe las unidades 1–5 según la tabla del spec (5.3) y sus reglas:
  - Unas 8–12 palabras nuevas por lección.
  - Cada unidad con todos los tipos de ejercicio que le correspondan; `speak` en todas las lecciones (1–2) y `listen_type` desde la unidad 4.
  - Explicaciones en español claras para un chico de 12 años.
  - Nombres de personas variados y neutros (Sam, Ana, Leo, Mia…).
  - **Revisa tú mismo cada frase en inglés**: tiene que ser correcta y natural.
- [ ] **Step 4:** La misma prueba debe PASAR.
- [ ] **Step 5:** Commit: `git commit -m "Modo principiante: formato del currículo y unidades 1-5"`.

### Task 4: Reproductor de lección: lógica pura

**Files:**
- Create: `src/lib/beginner/player.ts`
- Test: `src/lib/beginner/player.test.ts`

**Interfaces:**
- Consumes: `Lesson` y `Exercise` (Task 3).
- Produces:
  - `export type Answer = { kind: "choice"; index: number } | { kind: "text"; value: string } | { kind: "pairs"; matched: [string, string][] } | { kind: "spoken"; transcript: string } | { kind: "skip" }`
  - `export function checkAnswer(ex: Exercise, a: Answer): boolean`
    - `order_words`: compara sin mayúsculas, sin puntuación final y con espacios normalizados, contra cualquier `answers`.
    - `listen_type`: igual, pero contra `answer`.
    - `speak`: usa `scorePronunciation(transcript, text, "SUAVE").passed`; un `skip` cuenta como correcto y no suma error.
  - `export function playableExercises(lesson: Lesson, canSpeak: boolean): Exercise[]` (sin `speak` si `canSpeak` es falso)
  - `export type QueueState = { queue: string[] /* ids pendientes */; mistakes: number; firstTry: Record<string, boolean>; attempts: Record<string, number> }`
  - `export function startQueue(exercises: Exercise[]): QueueState`
  - `export function advanceQueue(s: QueueState, id: string, correct: boolean, isTest: boolean): QueueState`
    - Quita el actual de la cola.
    - Si falló y no es prueba, lo pone al final.
    - Registra `firstTry` solo en el primer intento, suma `attempts` y, si falló, suma `mistakes`.
  - `export function starsFor(mistakes: number): 1 | 2 | 3`
  - `export function testPct(s: QueueState): number` (% de `firstTry` correctos, redondeado)
  - `export const PASS_PCT = 70`

- [ ] **Step 1: Pruebas que fallan:**
  - `"order_words acepta variantes, sin mayúsculas ni punto final"`: con `answers: ["She is my sister.", "She's my sister."]`, `checkAnswer(ex, {kind:"text", value:"she's my sister"})` debe ser `true`, y `"my sister she is"` debe ser `false`.
  - `"listen_type ignora mayúsculas y espacios pero no acepta otra palabra"`: `"  Pencil "` es correcto; `"pencils"` no.
  - `"sin micrófono no hay ejercicios speak"`: `playableExercises(lesson, false).every(e => e.type !== "speak")`.
  - `"un error vuelve al final de la cola en lección pero no en prueba"`: tras `advanceQueue(s, "a", false, false)` la cola termina en `"a"`; con `isTest = true`, `"a"` ya no está.
  - `"firstTry solo cuenta el primer intento"`: fallar `"a"` y luego acertarlo deja `firstTry.a === false` y `mistakes === 1`.
  - `"estrellas"`: `starsFor(0)` = 3, `starsFor(1)` = 3, `starsFor(2)` = 2, `starsFor(3)` = 2 y `starsFor(4)` = 1.
  - `"la prueba aprueba con 70 %"`: 7 de 10 a la primera → `testPct` = 70 y aprobado; 6 de 10 → no aprobado.
- [ ] **Step 2:** Las pruebas deben FALLAR.
- [ ] **Step 3:** Implementa `player.ts`.
- [ ] **Step 4:** Las pruebas deben PASAR.
- [ ] **Step 5:** Commit: `git commit -m "Modo principiante: lógica del reproductor de lecciones"`.

### Task 5: Unidades 6–10

**Files:**
- Create: `src/lib/beginner/curriculum/unit06.ts` … `unit10.ts`
- Modify: `src/lib/beginner/curriculum/index.ts` (añadirlas)

- [ ] **Step 1:** Escribe las unidades 6–10 según la tabla del spec. El total del camino debe quedar en 350–450 palabras de las tarjetas «Aprende». Añade la prueba `"el camino enseña entre 350 y 450 palabras"` a `curriculum.test.ts`.
- [ ] **Step 2:** `npx vitest run src/lib/beginner` debe PASAR, incluidas todas las reglas de la Task 3 sobre las nuevas unidades.
- [ ] **Step 3:** Commit: `git commit -m "Modo principiante: unidades 6-10"`.

### Task 6: Desbloqueo y guardado de una lección

**Files:**
- Create: `src/lib/beginner/progress.ts` (puro)
- Test: `src/lib/beginner/progress.test.ts`
- Create: `src/lib/beginner/save.ts` (servidor: `import "server-only"`)
- Create: `src/app/api/principiante/leccion/route.ts`

**Interfaces:**
- Consumes: `allLessons`, `lessonById` (Task 3); `starsFor`, `PASS_PCT` (Task 4); `onPath` (Task 2).
- Produces (puro):
  - `export type Done = Record<string, { stars: number; bestPct: number }>` (clave = `lessonId`)
  - `export function isUnlocked(lessonId: string, done: Done, startUnit: number | null): boolean`
    - Toda unidad menor que `startUnit` está abierta.
    - La lección 1 de la unidad de inicio está abierta. Con `startUnit` null, la unidad de inicio es la 1.
    - Las lecciones 2–4 se abren con la anterior hecha.
    - La prueba se abre con las 4 lecciones hechas.
    - La lección 1 de la unidad N+1 se abre con la prueba de N aprobada (`bestPct ≥ 70`).
  - `export function nextLessonId(done: Done, startUnit: number | null): string | null` (la primera abierta y no hecha)
  - `export function mergeProgress(prev: { stars: number; bestPct: number } | undefined, now: { stars: number; pct: number }): { stars: number; bestPct: number }` (se queda con el máximo de cada uno)
- Produces (servidor): `POST /api/principiante/leccion`
  - Body (zod): `{ lessonId: string; results: { exerciseId: string; correct: boolean; attemptNo: number }[] /* 1..200 */; minutes: number /* 0..60 */ }`
  - Respuesta 200: `{ stars: number; pct: number; passed: boolean | null; xp: number; nextLessonId: string | null; unitUnlocked: number | null; graduated: boolean }`
  - Errores: 401 sin sesión, 404 si la lección no existe, 403 si está bloqueada.

- [ ] **Step 1: Pruebas que fallan** en `progress.test.ts`:
  - `"desde la unidad 1 solo está abierta u01-l1"`
  - `"la prueba se abre con las 4 lecciones"`
  - `"la unidad 2 se abre al aprobar la prueba con 70"`: con `bestPct` 69 sigue bloqueada; con 70, `u02-l1` se abre.
  - `"empezar en la unidad 4 abre las unidades 1–3 y u04-l1"`
  - `"repetir no baja estrellas ni porcentaje"`: `mergeProgress({stars:3,bestPct:90},{stars:1,pct:40})` → `{stars:3,bestPct:90}`.
- [ ] **Step 2:** Deben FALLAR.
- [ ] **Step 3:** Implementa `progress.ts`, y luego `save.ts` + la ruta. En una transacción de Prisma:
  - Calcula las estrellas con `starsFor` (la cantidad de resultados con `correct = false`). En una prueba, calcula `pct` a la primera y `passed`.
  - Crea un `Attempt` por resultado: `module: "LESSON"`, `prompt: exerciseId`, `response: ""`, `correct`, `attemptNo`.
  - Crea un `StudySession` (`module: "LESSON"`, `minutes`) si `minutes > 0`.
  - Hace upsert de `LessonProgress` con `mergeProgress` y suma 1 a `attempts`.
  - **Solo la primera vez** que se termina una lección (no una prueba), crea las `Card` de sus tarjetas «Aprende» con `createMany({ skipDuplicates: true })`. Valores: `term` = `en`, `meaningEs` = `es`, `example` = una frase de la lección que contenga el término (o el propio término), `category` = `unit.title`, `level` = `"A1"`.
  - Si se aprueba `u10-test`: pone `pathGraduatedAt = now`, `easyMode = false` y `level = "A2"` si era A1.
  - El XP de la respuesta es la suma de `xpForAttempt` (`src/lib/progress/xp.ts`) de los resultados.
- [ ] **Step 4:** Las pruebas unitarias deben PASAR. Además, `npx tsc --noEmit`.
- [ ] **Step 5:** Commit: `git commit -m "Modo principiante: desbloqueo y guardado de lecciones"`.

### Task 7: Pantallas del camino y de la lección

**Files:**
- Create: `src/app/(app)/principiante/page.tsx` (mapa de unidades)
- Create: `src/app/(app)/principiante/[leccion]/page.tsx` (servidor: valida que exista y esté abierta; si no, `redirect("/principiante")`)
- Create: `src/app/(app)/principiante/[leccion]/LessonPlayer.tsx` (cliente)
- Create: `src/components/beginner/` (un componente por tipo de ejercicio, más `LearnCards.tsx` y `LessonResult.tsx`)
- Modify: `src/lib/coach/persona.ts` (frases del DT para jóvenes)

**Interfaces:**
- Consumes: Tasks 3, 4 y 6; `speak` y `canRecognize` de `src/lib/speech`; `listen()` para `speak`; `useResume` (`src/lib/hooks/useResume.ts`) con la clave `principiante:${lessonId}`; `RedPenText`.
- Produces:
  - En `persona.ts`: `export const YOUTH_PRAISE: readonly string[]` y `export const YOUTH_RETRY: readonly string[]`, al menos 6 frases cada uno, amables y en español. Ejemplos: «¡Eso es!», «Casi. Mira bien la palabra.». Se eligen de forma determinista con el índice del ejercicio (sin `Math.random` en el render).
  - Mapa: encabezado «Camino principiante», estrellas totales y, por unidad, número, título y nivel, con sus lecciones (✓ y estrellas / ▶ siguiente / 🔒). El ▶ es un enlace con `aria-current="step"`; los 🔒 no son enlaces y llevan el texto «bloqueada» para lector de pantalla.
  - Reproductor:
    1. Tarjetas «Aprende» con el botón «Escuchar».
    2. Ejercicios uno a uno con «Comprobar».
    3. Si acierta, `note-ok` y una frase de `YOUTH_PRAISE`.
    4. Si falla, `note-bad` con la respuesta correcta (con `RedPenText` cuando es una frase), `explainEs` y una frase de `YOUTH_RETRY` en letra `hand`.
    5. Botón «Continuar».
    6. Barra de progreso (`role="progressbar"` con su `aria-valuenow`).
    7. Al final, `LessonResult`: estrellas (texto «3 de 3 estrellas»), XP, «Siguiente lección» y «Volver al camino»; en la prueba, aprobado o «Inténtalo otra vez».
  - `speak` lleva el botón «Ahora no puedo hablar», que envía `{kind:"skip"}`.
  - **testids:** `ejercicio`, `resultado-leccion`, `estrellas`.

- [ ] **Step 1:** Implementa las páginas y componentes. El audio de cada ejercicio con prompt en inglés se reproduce al tocar «Escuchar», nunca solo al cargar.
- [ ] **Step 2:** `npx tsc --noEmit && npm run lint` limpios.
- [ ] **Step 3:** Commit: `git commit -m "Modo principiante: pantallas del camino y reproductor de lecciones"`.

### Task 8: `/bienvenida`, evaluación y pruebas existentes

**Files:**
- Create: `src/app/(app)/bienvenida/page.tsx` y `Onboarding.tsx` (cliente)
- Create: `src/app/api/bienvenida/route.ts`
- Modify: `src/app/(app)/page.tsx:27`: si `!profile.placedAt`, redirige a `/bienvenida` cuando `!profile.onboardedAt` y a `/evaluacion` si ya respondió.
- Modify: `src/app/api/placement/route.ts:73`: si `profile.selfLevel` existe, guarda además `pathStartUnit: startUnitFromPlacement(level, beginner)`.
- Modify: `e2e/helpers.ts` (`signUp`) y `e2e/auth.spec.ts` si espera el título de la evaluación tras el alta.

**Interfaces:**
- Consumes: `onboardingPatch`, `startUnitFromPlacement` (Task 2).
- Produces:
  - Formulario de dos pasos:
    1. «¿Cuántos años tienes?» (`<input type="number" min=6 max=99>`, etiqueta exacta).
    2. «¿Cuánto inglés sabes?» (radios con estas etiquetas exactas, en orden: «Desde cero», «Intermedio», «Medio», «Avanzado», cada una con la ayuda del spec 5.1).
  - Botón «Continuar».
  - `POST /api/bienvenida` con body `{ age: number /* 6..99 entero */; knowledge: Knowledge }` → `{ next: "/principiante" | "/evaluacion" }`. Aplica `onboardingPatch` y responde 409 si el perfil ya tiene `placedAt`.
  - `signUp(page, email, { age = 30, knowledge = "Intermedio" } = {})` en `e2e/helpers.ts`: tras crear la cuenta, completa `/bienvenida` y sigue esperando el título «Antes de empezar, midamos tu nivel». Así todas las pruebas existentes funcionan igual.

- [ ] **Step 1:** Implementa la página, el API y los cambios de la redirección y del placement.
- [ ] **Step 2:** Actualiza `signUp`.
- [ ] **Step 3:** Commit: `git commit -m "Modo principiante: bienvenida con edad y nivel, y camino desde la evaluación"`.

### Task 9: Integración (Practicar, plan, Perfil y llamadas para jóvenes)

**Files:**
- Modify: `src/app/(app)/practicar/page.tsx`: tarjeta «Principiante: inglés desde cero» con «N de 50 lecciones». Va primera y con `highlighter` si `isYouth || onPath`; si no, al final.
- Modify: `src/lib/plan/plan.ts`:
  - `PlanModule` suma `"LESSON"`; `MODULE_HREF.LESSON = "/principiante"`; `MODULE_TITLE.LESSON = "Camino principiante"`.
  - `buildPlan(opts)` acepta `mode?: "path" | "youth" | "adult"` (por defecto `"adult"`).
- Modify: `src/lib/plan/today.ts`: calcula `mode` con `onPath` / `isYouth` y se lo pasa a `buildPlan`.
- Modify: `src/app/(app)/perfil/SettingsForm.tsx`, `perfil/page.tsx`, `src/lib/settings/schema.ts` (`age` opcional, de 6 a 99) y la acción o API que guarda los ajustes: guarda `birthYear = birthYearFromAge(age, now)`.
- Modify: `src/lib/conversation/prompt.ts`: `buildSystemPrompt(..., easy = false, youth = false)` añade el texto del spec 5.7. También `src/app/api/conversation/turn/route.ts`.
- Modify: `src/app/(app)/conversacion/page.tsx`: los jóvenes solo ven escenarios generales.
- Modify: `src/lib/conversation/scenariosGeneral.ts`: añade 3 escenarios escolares (A1, `topic: "general"`): `school-new-student`, `school-ask-teacher`, `school-hobbies-friend`.
- Test: `src/lib/plan/plan.test.ts` y `src/lib/conversation/prompt.test.ts` (ampliar)

**Interfaces:**
- Consumes: `isYouth`, `onPath`, `birthYearFromAge` (Task 2); `allLessons`, `Done` (Tasks 3 y 6).

- [ ] **Step 1: Pruebas que fallan** en `plan.test.ts`:
  - `"modo camino: solo LESSON y VOCABULARY, unos 2/3 en lección y sin pasar la meta"`: con `goalMinutes: 30`, la suma de minutos debe ser ≤ 30, todos los módulos ∈ {LESSON, VOCABULARY}, y LESSON debe tener ≥ 60 %.
  - `"modo joven: sin INTERVIEW y sin pasar la meta"`: con `goalMinutes: 30`, la suma debe ser ≤ 30 y no debe haber INTERVIEW.
  - `"modo adulto sin cambios"`: con los mismos argumentos de siempre, el resultado debe ser el mismo que el de hoy (`toEqual` contra una llamada sin `mode`).

  Y en `prompt.test.ts`: `"el prompt para jóvenes pide tono amable y vocabulario escolar"`.
- [ ] **Step 2:** Deben FALLAR.
- [ ] **Step 3:** Implementa. En los modos `path` y `youth`, reparte la meta sin el mínimo de 10 minutos por módulo: menos bloques, cada uno de ≥ 5 minutos, y la suma ≤ `goalMinutes`. En modo `youth`, quita INTERVIEW antes de repartir.
- [ ] **Step 4:** Deben PASAR. Además, `npm test` completo.
- [ ] **Step 5:** Commit: `git commit -m "Modo principiante: Practicar, plan del día, edad en Perfil y llamadas para jóvenes"`.

### Task 10: Pruebas de uso completo y verificación final

**Files:**
- Create: `e2e/beginner.spec.ts`

- [ ] **Step 1:** Escribe estas pruebas, usando siempre `.filter({ visible: true })` en las búsquedas que pueden repetirse, porque Next deja la pantalla anterior montada y oculta:
  - `"joven desde cero: bienvenida → camino → termina la lección 1 → estrellas y se abre la lección 2"`.
    - Usa `signUp` con edad 12 y «Desde cero». Comprueba que llega a «Camino principiante» sin pasar por la evaluación.
    - Responde la lección 1 leyendo cada ejercicio de `lessonById("u01-l1")`; para `speak`, toca «Ahora no puedo hablar».
    - Falla **dos** ejercicios distintos a propósito y comprueba que vuelven al final.
    - Comprueba `resultado-leccion` y «2 de 3 estrellas» (2 errores = 2 estrellas).
    - Al volver al camino, la lección 2 tiene `aria-current="step"`.
  - `"lección bloqueada por URL vuelve al camino"`: ir a `/principiante/u03-l1` lleva a `/principiante`.
  - `"intermedio va a la evaluación"`: con edad 14 e «Intermedio», aparece «Antes de empezar, midamos tu nivel».
  - `"un joven en el camino ve Principiante primero en Practicar"`.
- [ ] **Step 2:** Si Supabase local no responde, reinícialo (Task 1, paso 2). Luego: `pkill -f next-server; npm run build && PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e`. **Deben pasar todas, las 30 de hoy más las nuevas.**
- [ ] **Step 3:** Toma capturas a 390×844 en claro y oscuro de `/bienvenida`, `/principiante`, un ejercicio de cada tipo, un fallo con corrección y el resultado. Guárdalas en `/tmp/claude-0/s/499675605534/scratchpad/principiante/`. Míralas y arregla lo que se vea mal.
- [ ] **Step 4:** Commit: `git commit -m "Modo principiante: pruebas de uso completo"`. No hagas push.
