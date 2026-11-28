# Configuración y despliegue de AsesFinIA

## Arquitectura actual

El repositorio contiene:
- `index.html`: interfaz web.
- `app.py`: backend FastAPI para conversar con OpenRouter.
- `Dockerfile` y `requirements.txt`: ejecución del backend en Hugging Face Docker Space.
- `.github/workflows/sync-huggingface.yml`: sincronización automática desde GitHub.

## Configurar el Space

El Space existente debe usar el SDK **Docker**. El README de este repositorio declara `sdk: docker` y el puerto `7860`. GitHub Actions sincroniza los archivos después de cada push a `main`.

En Hugging Face abre el Space `laegtcl/asesfinIA`, entra a **Settings → Variables and secrets** y crea el secreto:
- Nombre: `OPENROUTER_API_KEY`
- Valor: tu clave privada de OpenRouter.

Opcionalmente puedes crear la variable `OPENROUTER_MODEL` con valor `openrouter/free`. No pegues la clave en el código, en GitHub ni en el chat.

## GitHub Actions

En **Settings → Secrets and variables → Actions** de GitHub debe existir el secreto `HF_TOKEN`, con permiso de escritura sobre el Space. El identificador del Space está fijado en el workflow, por lo que `HF_SPACE_ID` ya no es necesario.

## Pruebas

1. Espera que termine la sincronización y que Hugging Face reconstruya el Docker Space.
2. Abre `/health` en la URL del Space. Debe devolver `status: ok` y `model_configured: true` después de guardar el secreto.
3. Envía una consulta sencilla desde el chat y confirma que devuelve una respuesta generada.
4. Si la API gratuita alcanza sus límites, espera a que se restablezcan; no compres créditos si el objetivo sigue siendo probar sin costo.

## Seguridad y alcance

La clave de OpenRouter solo se lee desde el entorno del backend. El chat no debe solicitar contraseñas ni datos bancarios. Esta primera versión no guarda conversaciones ni integra Google Sheets. Las respuestas son informativas y no sustituyen asesoría financiera personalizada.
