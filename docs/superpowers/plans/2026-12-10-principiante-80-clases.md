# Camino principiante: de 50 a 80 clases — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** El dueño pidió «más de 70 clases en las 10 unidades». Cada unidad pasa de 4 lecciones + prueba a **7 lecciones + prueba = 8 clases**, o sea **80 clases** en total. Se mantienen las mismas 10 unidades y su progresión de dificultad.

**Contexto obligatorio (léelo antes de empezar):**
- Spec original: `docs/superpowers/specs/2026-12-10-modo-principiante-design.md`.
- Plan original: `docs/superpowers/plans/2026-12-10-modo-principiante.md`. Sus «Global Constraints» siguen vigentes, sobre todo las reglas de contenido de la Task 3, Step 3: inglés de EE. UU. correcto y natural, explicaciones para un chico de 12 años, nombres neutros, `speak` en todas las lecciones y `listen_type` desde la unidad 4.
- El código actual: `src/lib/beginner/curriculum/` (`types.ts`, `dsl.ts`, `index.ts`, `unit01.ts` … `unit10.ts`, `curriculum.test.ts`) y `src/lib/beginner/progress.ts`.

**Tech Stack:** igual que el plan original. Sin dependencias nuevas, **sin cambios en la base de datos** y sin migraciones.

## Decisiones (ya tomadas; no las cambies)

1. **Estructura de cada unidad:**

   | `index` | Qué es | Id |
   |---|---|---|
   | 1–4 | Lecciones existentes (**no cambies su contenido ni sus ids**) | `uNN-l1` … `uNN-l4` |
   | 5 | Lección nueva con vocabulario nuevo | `uNN-l5` |
   | 6 | Lección nueva con vocabulario o estructura nueva | `uNN-l6` |
   | 7 | **Repaso de la unidad**: sin palabras nuevas, mezcla todo lo de l1–l6 | `uNN-l7` |
   | 8 | Prueba de la unidad (ampliada para cubrir también l5–l7) | `uNN-test` (el id no cambia) |

   - Los ids de los ejercicios existentes (`uNN-lK-eM`) **no deben cambiar**: hay intentos guardados con esos ids.
   - Los ejercicios de las pruebas sí pueden cambiar o ampliarse.
2. **Tamaños:**

   | Clase | Ejercicios | Tarjetas «Aprende» | Palabras nuevas |
   |---|---|---|---|
   | l5, l6 | 8–10 | 1–3 | 6–10 cada una |
   | l7 (repaso) | 10–12 | exactamente 1, titulada «Recuerda», con 4–8 frases clave ya enseñadas | **0** |
   | Prueba | 12–15 | 0 | — |

   - Cada l5–l7 lleva 1–2 ejercicios `speak` y usa al menos 4 tipos de ejercicio distintos.
   - **Total del camino: entre 520 y 650 palabras o expresiones** (hoy son ~391).
3. **Temas de l5 y l6.** Si un tema ya está enseñado en l1–l4 de esa unidad (revísalo en el archivo), elige un tema cercano de la misma unidad que no se repita y anótalo en tu informe final.

   | Unidad | l5 | l6 |
   |---|---|---|
   | 1 Hello! | Presentar a alguien («This is my friend», «Nice to meet you») | El abecedario y deletrear («How do you spell…?»), letras con emoji 🔤 o similares |
   | 2 Numbers and colors | Números del 20 al 100 (decenas) | Formas y más colores (circle, square, triangle, star, pink, purple…) |
   | 3 My family | Mis amigos («my best friend», «his/her name is…») | Emociones (happy, sad, angry, scared, tired…) |
   | 4 My school | Instrucciones de clase (open your book, sit down, listen, write…) | Plurales: one book, two books, «How many…?» |
   | 5 Animals | Insectos y animales del mar | Describir animales («It has a long tail», big/small, fast/slow) |
   | 6 Food I like | Desayuno, almuerzo y cena | Pedir comida («I want…, please», «Here you are») |
   | 7 My day | Meses, estaciones y cumpleaños («My birthday is in May») | Con qué frecuencia: always, sometimes, never |
   | 8 I can do it! | Música e instrumentos | «I like playing…» (gustos con -ing) |
   | 9 My house and town | Transporte («by bus», «I walk to school») | Indicaciones: left, right, straight, next to |
   | 10 Right now | ¿Qué está haciendo tu familia? (he/she/they + -ing) | Preguntas en presente continuo («Are you…?», «What are you doing?») |

4. **Avance de quien ya empezó** (no hace falta migrar datos):
   - Las pruebas aprobadas siguen aprobadas y las unidades abiertas siguen abiertas.
   - La prueba de una unidad pide ahora las 7 lecciones (`index < 8`).
   - Las lecciones nuevas de unidades ya aprobadas quedan abiertas. En el camino (`/principiante`) muestran la nota **«Lección nueva»**, no «Para repasar». «Para repasar» queda solo para lecciones de unidades anteriores a `pathStartUnit`.
   - `nextLessonId` sigue devolviendo la primera clase abierta y sin hacer (puede ser una lección nueva de una unidad anterior). Es lo deseado.

## Review Focus

1. **Ids estables:** ningún id de lección ni de ejercicio de l1–l4 cambia (compáralo con `git show HEAD~N:…`). Añade una prueba que fije algunos ids existentes, por ejemplo `u01-l1-e1`, `u05-l4-e3` y `u10-l4-e1`, con su `type`.
2. **El repaso no enseña nada nuevo:** prueba nueva que lo comprueba.
3. **La prueba cubre la unidad entera:** cada prueba usa al menos una palabra enseñada en l5 o l6 de su unidad.
4. **Desbloqueo con usuarios existentes:** casos de `progress.test.ts` con un `Done` «antiguo» (l1–l4 + test hechos): la unidad siguiente sigue abierta, l5–l7 están abiertas y `nextLessonId` apunta a `uNN-l5`.
5. **El inglés:** revisa tú cada frase nueva. Tiene que ser correcta, natural y de nivel A1, sin palabras sin enseñar (la prueba «no se usan palabras sin enseñar» lo detecta).

---

### Task 1: Estructura de 8 clases (sin contenido nuevo aún)

**Files:** `src/lib/beginner/curriculum/types.ts`, `dsl.ts`, `unit01.ts` … `unit10.ts` (solo la llamada de la prueba), `curriculum.test.ts`, `src/lib/beginner/progress.ts`, `progress.test.ts`.

- [ ] **Step 1:** `types.ts`:
  - `lesson.id` con la regex `^u\d{2}-(l[1-7]|test)$`.
  - `index` de 1 a 8.
  - `unit.lessons` con `.min(5).max(8)` de momento; la Task 5 lo deja en `.length(8)`.
- [ ] **Step 2:** `dsl.ts`:
  - `lesson(unit, index 1–7, …)` lanza un error si `index` está fuera de 1–7.
  - Nuevo `unitTest(unit, title, drafts)` crea la prueba con `index: 8`, `isTest: true`, `learn: []` e id `uNN-test`.
  - Cambia las 10 llamadas actuales `lesson(U, 5, "Prueba…", [], …)` por `unitTest(...)`.
  - Los ids de los ejercicios de la prueba siguen siendo `uNN-test-eM`.
  - Comprueba que **ningún** id cambió: `allLessons().flatMap(l => l.exercises.map(e => e.id))`, antes y después, deben dar la misma lista.
- [ ] **Step 3:** `progress.ts`: revisa que la prueba se abra cuando estén hechas **todas** las lecciones de la unidad (`index < test.index`) y actualiza los comentarios («las 4 lecciones» → «todas las lecciones»).
- [ ] **Step 4:** `curriculum.test.ts`, de forma transitoria:
  - Las unidades tienen 4–7 lecciones, con `index` 1..n consecutivos, y la prueba al final con `index` 8.
  - `allLessons()[4].id` pasa a calcularse como la primera prueba.
  - Añade la prueba de ids fijos del Review Focus 1.
- [ ] **Step 5:** `npx tsc --noEmit && npm run lint && npm test` en verde → commit «Principiante: estructura de 8 clases por unidad».

### Task 2: Unidades 1–3 (l5, l6, l7 y prueba ampliada)

- [ ] Escribe l5, l6 y l7 de las unidades 1–3 según las Decisiones 1–3, con los ayudantes de `dsl.ts`.
- [ ] Amplía cada prueba a 12–15 ejercicios: conserva los existentes y añade los que cubren l5–l6.
- [ ] Revisa el inglés frase por frase.
- [ ] Tests en verde → commit «Principiante: unidades 1-3 con 8 clases».

### Task 3: Unidades 4–6

- [ ] Igual que la Task 2 → commit «Principiante: unidades 4-6 con 8 clases».

### Task 4: Unidades 7–10

- [ ] Igual que la Task 2 → commit «Principiante: unidades 7-10 con 8 clases».

### Task 5: Cierre: pruebas estrictas, interfaz y verificación

- [ ] **Step 1:** Pruebas de currículo definitivas:
  - Cada unidad tiene exactamente 8 clases: l1–l7 y la prueba.
  - `allLessons().length === 80`.
  - Tamaños de la Decisión 2: ejercicios por clase, `speak` y ≥ 4 tipos en l5–l7.
  - «El repaso (l7) no enseña palabras nuevas»: las palabras de sus tarjetas están en `taughtWordsBefore` de su l6.
  - «Cada prueba usa al menos una palabra de l5 o l6 de su unidad».
  - Rango de palabras 520–650 (cambia el actual 350–450).
  - `schema` con `.length(8)`.
- [ ] **Step 2:** `progress.test.ts`: los casos del Review Focus 4 y «la prueba se abre con las 7 lecciones».
- [ ] **Step 3:** `src/app/(app)/principiante/page.tsx`: nota «Lección nueva» para clases abiertas y sin hacer de unidades ≥ `pathStartUnit` que no son la siguiente. «Para repasar» queda solo para unidades < `pathStartUnit`.
- [ ] **Step 4:** Busca en `src/` y `e2e/` textos o números que supongan 50 clases o 4 lecciones (`grep -rn "50\|4 lecciones\|cuatro"`), y corrígelos. La tarjeta de Practicar ya usa `allLessons().length`.
- [ ] **Step 5:** Verificación completa:
  - `npx tsc --noEmit && npm run lint && npm test`.
  - Supabase local + `pkill -f next-server; npm run build && PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e`.
- [ ] **Step 6:** Capturas en celular (claro y oscuro) en `/tmp/claude-0/s/499675605534/scratchpad/principiante80/`: el camino con la unidad 1 de 8 clases, una lección l5, un repaso l7 y la prueba. Míralas tú.
- [ ] **Step 7:** Commit «Principiante: 80 clases, pruebas y nota de lección nueva».

**Informe final** (en español, breve):
- Total de clases, palabras y ejercicios.
- Temas que cambiaste respecto a la tabla, y por qué.
- Frases de las que no estés seguro.
- Resultado de las pruebas.

**No** hagas `git push`.
