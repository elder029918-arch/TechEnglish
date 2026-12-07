# TechEnglish Coach

App para pasar de inglés **A2 a B2 en 6 meses**, enfocada en **soporte técnico de TI bilingüe**.
Interfaz y explicaciones en español; práctica siempre en inglés. Incluye un **coach estricto**
que te regaña (Suave / Firme / Duro) y te hace repetir hasta que lo hagas bien.

Stack: Next.js 16 (App Router) · Capacitor 8 (Android) · TypeScript · Tailwind 4 · Supabase (Postgres + Auth) · Prisma 7 · Vitest · Playwright.

## Estado

| Etapa | Contenido | Estado |
|---|---|---|
| 1 | Base, autenticación, esquema, panel, ajustes del coach | ✅ |
| 1b | Diseño móvil + app Android (Capacitor) | ✅ |
| 2 | Conversación hablada (llamadas de soporte con regaño y voz del coach) | ✅ |
| 2b | Evaluación inicial de nivel (A1–C1) | ✅ |
| 3 | Tarjetas de vocabulario con SM-2 | ✅ |
| 4 | Escucha: dictado y «completa la frase» (0.7×/1×/1.2×, repetir, subtítulos, regaño con voz) | ✅ |
| 5 | Escritura: tickets y correos corregidos por la IA, reescribir hasta aceptar | ✅ |
| 6 | Lectura con glosario tocable (guardar en tarjetas) y comprensión | ✅ |
| 7 | Pronunciación con reconocimiento de voz y consejos para hispanohablantes | ✅ |
| 8 | Simulacro de entrevista por voz o texto | ✅ |
| 9 | Examen semanal (30 min, ajusta nivel y plan), plan diario mañana/tarde, panel completo | ✅ |
| 10 | Despliegue en Netlify + Supabase | ✅ en línea: https://techenglissh.netlify.app |

## Correr en local

Requisitos: Node 22+, Docker (para Supabase local).

```bash
npm install                 # también genera el cliente de Prisma
npx supabase start          # Postgres + Auth en Docker (http://127.0.0.1:55321)
cp .env.example .env        # pega la "Publishable key" que imprime `supabase status`
npm run db:migrate          # crea las tablas
npm run dev                 # http://localhost:3000
```

En local, Supabase no pide confirmar el correo: crea una cuenta en `/login` y entras directo.
Los correos de prueba se ven en http://127.0.0.1:55324 (Mailpit).

### Pruebas

```bash
npm test                    # unitarias (racha, minutos, coach, ajustes)
npm run build && npm run test:e2e   # punta a punta (escritorio y celular); requiere Supabase local
```

Si Playwright no encuentra su navegador, indica uno con `PW_CHROMIUM_PATH=/ruta/a/chromium`.

## App Android (Capacitor)

La app Android es un cascarón nativo que abre la app Next.js desde tu servidor. Así la clave de
Anthropic y la base de datos nunca salen del servidor, y el micrófono y la voz usan los motores
nativos de Android (plugins `speech-recognition` y `text-to-speech`).

Requisitos en tu PC: Node 22+, Android Studio (con SDK 36 y un emulador o un celular con
depuración USB) y el proyecto corriendo (`npm run dev`).

```bash
npm run cap:sync            # copia la config y los plugins al proyecto Android
npm run android:open        # abre el proyecto en Android Studio → botón ▶ Run
```

### Descargar el APK sin PC (GitHub Actions)

El workflow `.github/workflows/android-apk.yml` construye el APK cuando cambia algo de la app
nativa en `main`, o a mano en **Actions → APK Android → Run workflow**. Se descarga en:

- **Releases → «App Android (última versión)» → `TechEnglish-Coach.apk`** (directo desde el celular).
- **Actions → la ejecución → Artifacts** (en .zip, guardado 30 días).

Firma fija (opcional, para que cada APK nuevo se instale encima del anterior sin desinstalar):
crea un keystore y guárdalo en **Settings → Secrets and variables → Actions** como
`ANDROID_KEYSTORE_BASE64` (el archivo en base64), `ANDROID_KEYSTORE_PASSWORD` y `ANDROID_KEY_ALIAS`.

```bash
keytool -genkeypair -v -keystore techenglish.keystore -alias techenglish -keyalg RSA -keysize 2048 -validity 10000
```

```bash
base64 -w0 techenglish.keystore
```

¿A qué servidor se conecta? Variable `CAP_SERVER_URL` al hacer `cap:sync`:

| Dónde pruebas | Valor |
|---|---|
| Producción en Netlify (por defecto) | `https://techenglissh.netlify.app` |
| Emulador con `npm run dev` en tu PC | `http://10.0.2.2:3000` |
| Celular físico en tu wifi | `http://IP-DE-TU-PC:3000` (y `npm run dev -- -H 0.0.0.0`) |

```bash
CAP_SERVER_URL=http://192.168.1.50:3000 npm run cap:sync
```

En Windows (PowerShell): `$env:CAP_SERVER_URL="http://192.168.1.50:3000"; npm run cap:sync`.

Si el servidor no responde, la app muestra una pantalla de "sin conexión" con botón de reintentar.
El ícono y la pantalla de inicio se regeneran con:

```bash
node scripts/make-app-assets.mjs
npx capacitor-assets generate --android --iconBackgroundColor '#4f46e5' --iconBackgroundColorDark '#12112a' --splashBackgroundColor '#4f46e5' --splashBackgroundColorDark '#12112a'
```

## Variables de entorno

| Variable | Dónde | Para qué |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | cliente y servidor | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | cliente y servidor | Publishable/anon key (pública) |
| `DATABASE_URL` | solo servidor | Conexión de la app (pooler) |
| `DIRECT_URL` | solo CLI | Migraciones de Prisma |
| `GEMINI_API_KEY` | **solo servidor** | IA gratuita (Google AI Studio). Si existe, se usa Gemini. Nunca con prefijo `NEXT_PUBLIC_` |
| `GEMINI_MODEL` | solo servidor | Opcional. Por defecto `gemini-flash-latest` |
| `AI_PROVIDER` | solo servidor | Opcional: `gemini` o `anthropic` para forzar el proveedor |
| `ANTHROPIC_API_KEY` | **solo servidor** | Claude (de pago, opcional). Nunca con prefijo `NEXT_PUBLIC_` |
| `ANTHROPIC_MODEL` | solo servidor | Opcional. Modelo de Claude; por defecto `claude-opus-5-5` |
| `AI_MOCK` | solo servidor | `1` = coach falso para pruebas e2e (no llama a la API). Nunca en producción |

## Seguridad

- Las tablas tienen **RLS activado sin políticas**: la API REST de Supabase no las expone;
  solo el servidor accede vía Prisma.
- La identidad se verifica en el servidor con `supabase.auth.getClaims()`.
- La clave de Anthropic solo se usa en rutas del servidor.

## Supabase en la nube

1. Crea un proyecto en supabase.com.
2. En *Connect*, copia la cadena del **pooler en modo transacción** (puerto 6543) en
   `DATABASE_URL` añadiendo `?pgbouncer=true`, y la de **modo sesión** (5432) en `DIRECT_URL`.
3. En *Project Settings → API keys*, copia la publishable key.
4. `npm run db:deploy` para aplicar las migraciones.
5. En *Authentication → URL Configuration*, pon tu dominio como Site URL y añade
   `https://tu-dominio/auth/callback` a Redirect URLs.

## Desplegar en Netlify

Ver [docs/despliegue.md](docs/despliegue.md). Se hace al terminar el proyecto (etapa 10).

## Evaluación inicial de nivel

Al registrarte, la app te lleva a `/evaluacion` antes de empezar: 20 preguntas de gramática y
vocabulario (A1–C1), 6 de escucha y una respuesta escrita que Claude califica (en el servidor).
El nivel final pondera 2/3 la parte objetiva y 1/3 la escritura (`src/lib/placement/scoring.ts`).
Se puede repetir desde Perfil. La meta es B2, o C1 si ya estás en B2.

## Tarjetas de vocabulario (etapa 3)

- Mazo de 75 palabras de soporte de TI (15 por nivel, A1–C1) en `src/lib/vocab/deck.ts`; se
  introducen 15 nuevas por día empezando por tu nivel. También puedes añadir palabras propias.
- Modo activo: ves el significado en español y el ejemplo con un hueco, y escribes o dices la
  palabra. Si fallas, el coach te regaña (también en voz) y la escribes hasta acertar.
- SM-2 (`src/lib/vocab/sm2.ts`): al primer intento eliges Difícil/Bien/Fácil (calidad 3/4/5) y
  ves cuándo vuelve; si fallaste antes, la calidad es 2 y la tarjeta vuelve a empezar.
- El servidor recalcula SM-2 con el estado guardado. Los fallos van a «errores recurrentes»
  y el tiempo activo cuenta para la meta diaria (`/api/study`).

## Cómo funcionan las llamadas (etapa 2)

1. Eliges un escenario (contraseña bloqueada, impresora, VPN…). Tú eres el agente; Claude es el cliente.
2. Hablas (micrófono) o escribes. El texto va a `POST /api/conversation/turn`, que llama a Claude
   **desde el servidor** con salida estructurada: versión corregida, errores explicados en español,
   versión más natural, regaño según tu severidad y la siguiente frase del cliente.
3. La app (no el modelo) decide si el turno pasa: en Firme/Duro con cero errores; en Suave se
   tolera un error de tono o fluidez. Si no pasa, repites la misma frase. Con «Intentos antes de
   ver la respuesta» = N, tras N intentos aparece «Seguir con la versión corregida» (0 = nunca).
4. Cada intento se guarda en `Attempt`, cada error en `ErrorLog` (alimenta «errores recurrentes»)
   y al colgar se suman los minutos en `StudySession`.

## Limitaciones del navegador

- **Reconocimiento de voz**: en la app Android se usa el reconocedor nativo (plugin de
  Capacitor), porque dentro de la WebView `SpeechRecognition` no existe. En el navegador:
  fiable en Chrome y Edge; Safari/iOS es inestable y Firefox no lo tiene (ahí se escribe).
- **Pronunciación**: el navegador entrega palabras, no fonemas; se marcan las palabras que el
  reconocedor entendió distinto.
