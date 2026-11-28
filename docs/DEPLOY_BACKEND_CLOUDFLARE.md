# Backend gratuito de AsesFinIA con Cloudflare Workers

La interfaz se mantiene en el Hugging Face Static Space gratuito. Este Worker recibe las consultas del navegador y llama a OpenRouter sin exponer la API key.

## 1. Crear el Worker

1. Inicia sesión en https://dash.cloudflare.com/
2. Ve a **Workers & Pages** y crea un Worker.
3. Copia el contenido de `worker.js` de este repositorio en el editor del Worker y despliega.

## 2. Añadir el secreto de OpenRouter

En la configuración del Worker abre **Settings → Variables and Secrets** y crea un secreto:
- Nombre: `OPENROUTER_API_KEY`
- Valor: la clave creada en OpenRouter.

No publiques la clave ni la incluyas en el código.

## 3. Configurar variables del Worker

Crea estas variables de texto:
- `OPENROUTER_MODEL` = `openrouter/free`
- `ALLOWED_ORIGINS` = origen exacto de la app estática de Hugging Face, por ejemplo `https://laegtcl-asesfinia.hf.space`

Si también se usará desde Google Sites, agrega el origen exacto de ese sitio separado por coma. No incluyas rutas después del dominio. Confirma primero el dominio real del Space en Hugging Face.

## 4. Conectar la interfaz

Copia la URL pública del Worker, por ejemplo `https://nombre-worker.tu-subdominio.workers.dev`. En `index.html`, cambia:
`const API_BASE_URL = "";`
por:
`const API_BASE_URL = "https://URL-REAL-DEL-WORKER";`

Usa la URL real que Cloudflare asigna. Guarda el cambio en GitHub; el workflow sincronizará la interfaz estática con Hugging Face.

## 5. Prueba

Abre `https://URL-REAL-DEL-WORKER/health`. Debe mostrar `status: ok` y `model_configured: true`. Luego prueba una consulta en AsesFinIA.

## Seguridad y costos

- El secreto solo se configura en Cloudflare, nunca en el frontend ni en GitHub.
- Revisa los límites actuales del plan gratuito de Cloudflare y OpenRouter antes de uso público; los límites y disponibilidad pueden cambiar.
- Este backend no guarda conversaciones ni integra Google Sheets.
- La primera versión limita tamaño de consultas, historial y tokens de respuesta, pero antes de una publicación pública conviene añadir controles de abuso más sólidos.
