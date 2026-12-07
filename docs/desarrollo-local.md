# Probar la app en tu PC

La app local usa el mismo Supabase de la nube que Netlify (no hace falta Docker).

1. En la carpeta del proyecto crea un archivo llamado **`.env.local`** (con el punto al inicio) con este contenido:

   ```
   NEXT_PUBLIC_SUPABASE_URL="https://kwufmbegcihphcqmrktb.supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="sb_publishable_NCwL5331IQ3Oqugv4USTsg_LXf8rQGq"
   DATABASE_URL="PEGA-AQUÍ-EL-MISMO-VALOR-QUE-PUSISTE-EN-NETLIFY"
   ANTHROPIC_API_KEY="PEGA-AQUÍ-TU-CLAVE-DE-ANTHROPIC"
   ```

   - `DATABASE_URL`: el mismo texto que pusiste en Netlify (Site configuration → Environment variables → DATABASE_URL).
   - `ANTHROPIC_API_KEY`: tu clave. Si no quieres gastar créditos mientras pruebas, quita esa línea y pon `AI_MOCK="1"` (coach de prueba, respuestas simples).
   - Este archivo **nunca** se sube a GitHub (está en `.gitignore`). No lo compartas.

2. Reinicia el servidor: `Ctrl + C` y luego `npm run dev`.
3. Abre http://localhost:3000 e inicia sesión con tu cuenta de siempre.

Nota: lo que hagas en local se guarda en tu base de datos real (tu progreso cuenta).
