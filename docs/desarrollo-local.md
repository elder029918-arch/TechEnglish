# Probar la app en tu PC

La app local usa el mismo Supabase de la nube que Netlify (no hace falta Docker).

1. En la carpeta del proyecto crea un archivo llamado **`.env.local`** (con el punto al inicio) con este contenido:

   ```
   NEXT_PUBLIC_SUPABASE_URL="https://kwufmbegcihphcqmrktb.supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="sb_publishable_NCwL5331IQ3Oqugv4USTsg_LXf8rQGq"
   DATABASE_URL="PEGA-AQUÍ-EL-MISMO-VALOR-QUE-PUSISTE-EN-NETLIFY"
   GEMINI_API_KEY="PEGA-AQUÍ-TU-CLAVE-DE-GEMINI"
   ```

   - `DATABASE_URL`: el mismo texto que pusiste en Netlify (Site configuration → Environment variables → DATABASE_URL).
   - `GEMINI_API_KEY`: clave gratuita de Google. Créala en https://aistudio.google.com/apikey (inicia sesión con tu cuenta de Google → «Create API key»). No pide tarjeta.
   - Sin clave puedes poner `AI_MOCK="1"` (coach de prueba, respuestas simples).
   - Opcional: `ANTHROPIC_API_KEY` si algún día quieres usar Claude (de pago).
   - Este archivo **nunca** se sube a GitHub (está en `.gitignore`). No lo compartas.

2. Reinicia el servidor: `Ctrl + C` y luego `npm run dev`.
3. Abre http://localhost:3000 e inicia sesión con tu cuenta de siempre.

Nota: lo que hagas en local se guarda en tu base de datos real (tu progreso cuenta).
