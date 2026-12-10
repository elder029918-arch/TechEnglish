# Modo principiante: diseño

Fecha: 2026-12-10 · Estado: borrador para aprobación del dueño

## 1. Intención

El hermano menor del dueño (12 años) quiere aprender inglés para el colegio y parte casi de cero. El modo no es solo para él: sirve para **cualquier chico de 10 a 16 años que empiece desde cero**.

Hoy la app no le sirve a alguien así:
- La evaluación de nivel detecta si alguien está «antes de A1» y activa `easyMode`, pero ese modo solo simplifica las conversaciones.
- El resto da por hecho que ya sabes algo: llamadas de soporte, tickets, lecturas largas, examen semanal de 30 minutos.
- El vocabulario general tiene solo 15 palabras A1.
- El coach regaña «Duro» por defecto.

**Qué se quiere:** un camino que **empiece muy bajo y suba la dificultad poco a poco**, con temas del colegio y un coach amable.

## 2. Objetivos, no objetivos y antiobjetivos

**Objetivos**
- Al entrar por primera vez, preguntar la **edad** y **cuánto inglés sabe**.
- Un **camino de lecciones en orden** (unidades → lecciones → prueba de unidad) desde cero hasta el inicio de A2, que se va desbloqueando.
- Para 10–16 años: tono amable (sin regaño fuerte), temas del colegio y meta diaria realista.
- Reutilizar lo que ya existe: XP, racha, minutos, voz, reconocimiento de voz y diseño «La libreta del DT».

**No objetivos (por ahora)**
- Una app separada para niños: el dueño eligió la opción B, una **sección dentro de la app normal**.
- Contenido generado por IA en las lecciones.
- Cuentas de padres, control parental o varios perfiles en una cuenta.
- Mandar los errores de las lecciones a «Mis errores».

**Antiobjetivos** (aunque funcione, sería un fracaso si…)
- Un chico de 12 años ve regaños duros o contenido de soporte técnico como lo primero que encuentra.
- Un ejercicio tiene la respuesta equivocada, se contradice o enseña inglés incorrecto. El contenido debe ser revisado y tener pruebas.
- Hay saltos de dificultad que frustran: una lección no puede usar palabras o gramática que el camino aún no enseñó.
- Se piden datos personales de más a un menor. Solo se pide la edad.

## 3. Decisiones del dueño

1. **Opción B:** el camino es una sección más de la app normal, no una app aparte.
2. **Pregunta inicial** (antes de la evaluación de nivel): edad + «¿Cuánto inglés sabes?» con cuatro opciones, en este orden:
   - **Desde cero** → **sin prueba**: empieza en la lección 1 del camino.
   - **Intermedio**, **Medio**, **Avanzado** → **todos hacen la prueba de nivel** que ya existe y empiezan donde les toque.
3. El público es de 10 a 16 años, aunque la sección sirve para cualquiera que empiece de cero.

## 4. Enfoques considerados

- **A) Experiencia aparte**: inicio y menú propios para principiantes, con «graduación» a la app normal. Lo protege más del contenido de adultos, pero duplica pantallas. **Descartado por el dueño.**
- **B) Sección dentro de la app normal** (elegido): `/principiante`, destacada en Practicar y en el plan del día de quien la esté siguiendo. Es más simple y todo lo demás sigue disponible.
- **Contenido escrito de antemano vs. generado por IA:** escrito de antemano (llamada del diseñador). Es confiable para menores, gratis, funciona sin conexión a la IA y se puede probar. La IA se queda en las conversaciones, como hoy.

## 5. Diseño

### 5.1 Primera entrada: `/bienvenida`
- Un usuario nuevo (`onboardedAt` vacío y sin `placedAt`) va a `/bienvenida` en lugar de a `/evaluacion`. Hoy `src/app/(app)/page.tsx` redirige a `/evaluacion` cuando falta `placedAt`.
- Los usuarios existentes que ya tienen `placedAt` **no** pasan por aquí. Pueden poner su edad en Perfil.

**Paso 1 · Edad:** campo numérico de 6 a 99, con la etiqueta «¿Cuántos años tienes?».
- Se guarda como `birthYear` (año actual − edad), para que la edad «crezca» sola.
- **Joven** = 16 años o menos (función pura `isYouth(birthYear, now)`).

**Paso 2 · «¿Cuánto inglés sabes?»** (radios, en este orden, cada uno con una línea de ayuda):
- Desde cero: «No sé nada o casi nada».
- Intermedio: «Entiendo palabras y frases sueltas».
- Medio: «Puedo hablar de cosas sencillas».
- Avanzado: «Me defiendo bien».

**Al enviar:** `POST /api/bienvenida` con `{ age, knowledge }`, validado con zod.
- Siempre: guarda `birthYear`, `selfLevel` y `onboardedAt`.
- Si es joven: `severity = SUAVE`, `focus = GENERAL` y `dailyGoalMinutes = 30`.
- Si es adulto y elige «Desde cero»: `severity = FIRME` y `dailyGoalMinutes = 60`; el enfoque se queda en MIXED. *(Llamada del diseñador: el regaño «Duro» y 8 horas diarias no tienen sentido para alguien que empieza de cero.)*
- Los valores por defecto se aplican **una sola vez**, en `/bienvenida`. Después el usuario puede cambiar el coach, el enfoque y la meta en Perfil, también si es joven. *(Llamada del diseñador.)*
- **Desde cero:**
  - Guarda `placedAt = now`, `level = A1` (es el mínimo del enum), `easyMode = true` y `pathStartUnit = 1`.
  - Redirige a `/principiante`.
- **Resto:** redirige a `/evaluacion`.
  - Al terminar la evaluación, el API de placement fija `pathStartUnit` si corresponde (ver 5.6).
  - Si es joven, se mantienen SUAVE, GENERAL y 30 minutos.

### 5.2 El camino: `/principiante`
- Muestra las unidades como un mapa vertical con la estética de la libreta: renglones y números de unidad en letra de marcador.
- Cada unidad muestra sus lecciones con su estado:
  - ✓ hecha, con 1 a 3 estrellas.
  - ▶ la siguiente.
  - 🔒 bloqueada.
- Al final de cada unidad está la «Prueba de la unidad».
- Encabezado: «Camino principiante», estrellas totales y unidad actual.

**Desbloqueo** (funciones puras en `src/lib/beginner/progress.ts`):
- Las unidades anteriores a `pathStartUnit` están abiertas para repasar.
- Dentro de una unidad, cada lección se abre al terminar la anterior.
- La prueba de la unidad se abre al terminar las 4 lecciones.
- La unidad siguiente se abre al **aprobar** la prueba de la unidad (≥ 70 % a la primera).
- Sin `pathStartUnit` (usuarios A2+ o adultos que nunca lo activaron): la unidad 1 está abierta y el resto se desbloquea normal. Pueden usarlo como repaso.

### 5.3 Currículo (contenido escrito en `src/lib/beginner/curriculum.ts`)

10 unidades. Cada una tiene **4 lecciones** (8–10 ejercicios cada una) y **1 prueba** (10–12 ejercicios que mezclan la unidad). Temas y gramática en el orden escolar habitual:

| # | Unidad | Vocabulario | Gramática | Nivel |
|---|---|---|---|---|
| 1 | Hello! | saludos, despedidas, nombre | I'm…, My name is…, What's your name? | Pre-A1 |
| 2 | Numbers and colors | 1–20, colores, edad | How old are you? I'm 12. | Pre-A1 |
| 3 | My family | familia | this is, my/your, he/she is | Pre-A1 |
| 4 | My school | útiles y salón de clases | a/an, plurales, What's this? It's a… | A1 |
| 5 | Animals | animales, partes del cuerpo | have got / has got | A1 |
| 6 | Food I like | comida y bebida | I like / I don't like, Do you like…? | A1 |
| 7 | My day | rutina, días, la hora | presente simple (he/she + s) | A1 |
| 8 | I can do it! | deportes y pasatiempos | can / can't | A1 |
| 9 | My house and town | casa y lugares | there is / there are, in/on/under | A1+ |
| 10 | Right now | ropa y clima | presente continuo | A1+ → A2 |

**Reglas del contenido:**
- **Nunca** usar palabras o gramática que el camino no haya enseñado todavía. Si una lección usa una palabra nueva, va en su tarjeta «Aprende».
- Inglés de EE. UU., correcto y natural. Temas y nombres apropiados para 10–16 años. Nada de marcas, violencia ni temas de adultos.
- **Tamaño del vocabulario:** unas **350–450 palabras y expresiones** en total al final de la unidad 10, que es lo esperable al empezar A2. Unas 8–12 palabras nuevas por lección. *(Llamada del diseñador.)*
- Cada lección empieza con **1–3 tarjetas «Aprende»**. **Una tarjeta puede enseñar un grupo** (por ejemplo, los números 1–10 o la familia), hasta unas 8 palabras, cada una con su emoji y su audio.
- La prueba de «palabras no enseñadas» usa la lista acumulada de las tarjetas «Aprende». También permite una lista corta de palabras funcionales que se dan por enseñadas con la gramática: *I, you, he, she, it, we, they, is, are, am, a, an, the, and, my, your, this, that, yes, no, not*, etc.
- Detalle de cada tarjeta:
  - Palabra(s) o frase con emoji y botón de audio.
  - Explicación corta en español pensada para un chico, por ejemplo: «Con *he* y *she* el verbo lleva una *s*: *she plays*».
- Las «imágenes» son **emojis** (no hay archivos de imagen). Las opciones de un mismo ejercicio deben verse claramente distintas.

**Tipos de ejercicio** (unión discriminada con zod):
- `pick_picture`: se oye o se lee una palabra en inglés → se elige entre 3–4 emojis.
- `pick_word`: frase en español → se elige su inglés (o al revés).
- `fill_blank`: frase con un hueco → se elige la opción correcta.
- `order_words`: se tocan fichas para armar la frase (se aceptan la frase exacta y las variantes listadas).
- `match_pairs`: se unen 4 parejas, inglés–español o inglés–emoji.
- `listen_type`: se oye una palabra corta y se escribe. Solo desde la unidad 4; se ignoran mayúsculas y espacios.
- `speak`: se oye y se repite con el micrófono.
  - Se califica con `src/lib/pronunciation/score.ts`, que ya existe, sin IA.
  - «Ahora no puedo hablar» lo salta sin penalización.
  - Sin reconocimiento de voz, el ejercicio no aparece.

### 5.4 La lección: `/principiante/[leccion]`
- Arriba, una barra de progreso.
- Un ejercicio a la vez, con botón «Comprobar».
- **Si acierta:** nota verde y «¡Bien!»; a veces una frase manuscrita del DT, de un grupo de frases de ánimo.
- **Si falla:**
  - Corrección con la estética de bolígrafo rojo (`RedPen`), con la respuesta correcta y una explicación corta en español.
  - El DT, en tono amable, de un grupo nuevo de frases para jóvenes, por ejemplo «Casi. Mira bien la *s*».
  - El ejercicio **vuelve al final de la lección**: hay que acertarlo para terminar. Es la idea de «repetir hasta hacerlo bien», pero amable.
  - **Sin tarjetas amarilla o roja** en el camino principiante.
- **Al terminar:**
  - Pantalla de resultado con estrellas: 3 si tuvo 0–1 errores, 2 si tuvo 2–3, 1 si tuvo más.
  - Muestra XP ganados, «Siguiente lección» y «Volver al camino».
  - Un poco de confeti, que ya existe y respeta `prefers-reduced-motion`.
- **Prueba de unidad:** mismo reproductor, pero los fallos **no** vuelven. Se calcula el % de aciertos a la primera; con ≥ 70 % se aprueba, si no, «Inténtalo otra vez» (se puede repetir sin límite).
- **Audio** con `speak()`. La pausa del sonido de concentración ya funciona sola.
- **Si se sale a mitad:** se guarda el avance con `useResume` (24 h), igual que los exámenes.

### 5.5 Guardar el progreso: `POST /api/principiante/leccion`
- **Entrada:** `{ lessonId, results: [{ exerciseId, correct, attemptNo }], minutes }` (zod).
- **El servidor:**
  - Comprueba que la lección existe y está desbloqueada para ese usuario.
  - Recalcula las estrellas y el aprobado a partir de `results`.
  - Guarda un `Attempt` por resultado con `module = LESSON`. Así el XP sale con la fórmula de siempre: 10 a la primera, 5 después.
  - Registra un `StudySession` con los minutos, para la racha y los minutos del día.
  - Hace upsert de `LessonProgress`, quedándose con las mejores estrellas.
- **Al terminar una lección por primera vez,** sus palabras de las tarjetas «Aprende» se añaden a las Tarjetas de vocabulario del usuario, con su `Card` SM-2. Se usa `term` en inglés, `meaningEs`, un ejemplo de la lección y la categoría del tema. Se saltan las que ya tiene (`@@unique([userId, term])`). Así las Tarjetas solo repasan lo que el camino ya enseñó. *(Llamada del diseñador.)*
- **Responde** `{ stars, passed?, xp, nextLessonId?, unitUnlocked?, graduated? }`.
- **Graduación** (al aprobar la prueba de la unidad 10):
  - Si `level` < A2, pasa a A2, y apaga `easyMode`.
  - Muestra «¡Terminaste el camino!» con enlaces a las secciones normales y a la evaluación completa.

### 5.6 Relación con la evaluación de nivel
Al terminar la evaluación de nivel, si el usuario tiene `selfLevel` (pasó por `/bienvenida`), el API de placement fija `pathStartUnit`:
- Si el resultado es «principiante, antes de A1» (`beginner = true`): `pathStartUnit = 1`.
- Si es A1: `pathStartUnit = 4`. Las unidades 1–3 quedan abiertas para repasar.
- Si es A2 o más: `pathStartUnit = null`. La sección queda disponible pero no destacada.

Si el nivel cambia por otra vía (examen semanal, «Usar este nivel» de la evaluación completa o edición manual en Perfil), **no se toca `pathStartUnit`**. Como «en el camino» exige `level` menor que A2, al subir a A2 la sección deja de destacarse sola y el plan vuelve al normal. El camino queda abierto para repasar. *(Llamada del diseñador.)*

### 5.7 Dónde aparece en la app
- **Practicar:** tarjeta «Principiante: inglés desde cero» con su progreso.
  - Va primero y destacada (resaltador amarillo) si el usuario es joven o tiene `pathStartUnit` y no se ha graduado.
  - Si no, va al final de la lista.
- **Inicio («Jugadas de hoy»):**
  - **«En el camino»** = tiene `pathStartUnit`, no tiene `pathGraduatedAt` y su `level` es menor que A2. Se calcula, no se guarda.
  - **Usuarios en el camino:** el plan tiene solo dos bloques:
    - «Camino principiante» (nuevo `PlanModule` `LESSON` → `/principiante`), con unos 2/3 de la meta.
    - «Tarjetas», con el resto.
    - Escucha, Reto, Mis errores, Entrevista, Escritura, Lectura y Examen semanal no salen en su plan, aunque siguen disponibles desde Practicar. Para ellos la prueba de unidad hace de examen.
  - **Jóvenes que no están en el camino** (A2 o más, o graduados): reciben el plan normal **sin Entrevista**, porque es una entrevista de trabajo. Su enfoque GENERAL ya hace que Lectura, Escritura y Escucha usen contenido general, no de soporte TI.
  - **Tiempo:** la suma de minutos del plan **no debe pasar de `dailyGoalMinutes`**. El mínimo actual de 10 minutos por módulo se ajusta: con metas cortas se ponen menos bloques. Así un plan de 30 minutos no se convierte en 90.
  - Los adultos que no están en el camino no cambian.
  - *(Llamadas del diseñador.)*
- **Llamadas, para jóvenes:**
  - Solo los escenarios generales, no los de soporte TI.
  - El prompt del coach añade «el estudiante es un adolescente: vocabulario escolar, tono amable y alentador, nada inapropiado».
  - Llamada del diseñador: añadir 3 escenarios escolares: compañero nuevo, preguntar a la profesora, hablar de pasatiempos con un amigo.
- **Perfil:** campo «Edad», editable; recalcula `birthYear`. Cambiar la edad **no** cambia el coach, el enfoque ni la meta guardados. Lo que depende de la edad en cada momento (escenarios de llamadas, tono para jóvenes en el prompt, quitar Entrevista del plan y destacar la sección) se calcula con `isYouth` cada vez. Un chico que cumple 17 pasa solo a la experiencia de adulto, pero conserva sus ajustes. *(Llamada del diseñador.)*

### 5.8 Datos (Prisma, migración nueva)
- `Profile`:
  - `birthYear Int?`
  - `selfLevel SelfLevel?` (enum `CERO | INTERMEDIO | MEDIO | AVANZADO`)
  - `onboardedAt DateTime?`
  - `pathStartUnit Int?`
  - `pathGraduatedAt DateTime?`
- `Module`: nuevo valor `LESSON`.
- Nuevo `LessonProgress`:
  - Campos: `id`, `userId`, `lessonId String`, `stars Int`, `bestPct Int`, `completedAt DateTime`, `attempts Int @default(1)`.
  - `@@unique([userId, lessonId])` y relación con Profile (onDelete Cascade).
- RLS: igual que las demás tablas (activado, sin políticas). **La migración en la nube la aplica el agente principal** con el MCP de Supabase y la registra en `_prisma_migrations`; el constructor solo la crea y la aplica en local.

## 6. Restricciones
- Lee `AGENTS.md`: Next 16 con `cacheComponents` (Suspense alrededor de `XContent`), `proxy.ts`, React 19.
- Reglas de lint: `react-hooks/set-state-in-effect` y `react-hooks/refs`.
- Diseño «La libreta del DT»: usa los tokens y clases de `globals.css` (`sheet`, `ruled`, `btn-*`, `hand`, `display-title`, `RedPen`, etc.). Debe verse bien en celular, en escritorio y en modo oscuro.
- Interfaz en español; contenido de práctica en inglés.
- Accesibilidad: AA, foco visible, objetivos de 44 px, `prefers-reduced-motion`, y los ejercicios usables con teclado y lector de pantalla (por ejemplo, `match_pairs` con botones y `order_words` con fichas que son botones).
- Sin dependencias nuevas, sin claves y sin `NEXT_PUBLIC_` para nada secreto.
- No cambiar el comportamiento de adultos ya colocados.
- Pruebas:
  - **Unitarias:**
    - Integridad del currículo: ids únicos, respuestas válidas, opciones distintas, que ninguna lección use palabras que el camino no ha enseñado antes (lista de vocabulario acumulada por unidad) y que cada ejercicio tenga explicación.
    - Desbloqueo, estrellas, aprobado, `isYouth` y la elección de `pathStartUnit`.
  - **e2e:**
    - Alta joven «desde cero» → `/principiante` → terminar la lección 1 → estrellas y la lección 2 se abre.
    - Alta «Intermedio» → evaluación de nivel.
    - Los `signUp` de las pruebas existentes deben pasar por `/bienvenida` como adulto «Intermedio» para que sigan funcionando igual.
  - Todas las pruebas actuales siguen en verde.

## 7. Lo que queda al constructor
- La redacción exacta de los ejercicios y de las frases del DT, siguiendo las reglas de 5.3.
- La forma visual exacta del mapa de unidades y del reproductor, dentro del diseño existente.
- La organización interna de archivos bajo `src/lib/beginner/` y `src/app/(app)/principiante/`.
- Puede entregar el contenido por tandas (unidades 1–5 y luego 6–10) siempre que todo pase las pruebas al final.

## 8. Llamadas del diseñador (revisables por el dueño)
- Joven = 16 años o menos. Para jóvenes: coach SUAVE, enfoque GENERAL y meta de 30 minutos diarios.
- «Desde cero» guarda `level = A1` (el enum no tiene nivel menor), con `easyMode` activado.
- 10 unidades hasta el inicio de A2; 4 lecciones + prueba por unidad; aprobar con 70 %.
- En el camino no hay tarjetas amarilla o roja: el ejercicio fallado se repite al final.
- Los errores de las lecciones no van a «Mis errores» en esta versión.
- 3 escenarios de llamada escolares para jóvenes.
- Adultos «desde cero»: coach FIRME, 60 minutos diarios, enfoque MIXED.
- Valores por defecto solo en `/bienvenida`; después se pueden cambiar en Perfil. Lo que depende de la edad se calcula en cada momento.
- Plan del día del camino: «Camino principiante» + «Tarjetas», sin pasar de la meta. Jóvenes fuera del camino: plan normal sin Entrevista.
- Las palabras de cada lección terminada pasan a las Tarjetas.
- Unas 350–450 palabras en total; una tarjeta «Aprende» puede enseñar un grupo.
- Subir de nivel por otra vía no toca el camino; solo deja de destacarse al llegar a A2.
